import 'server-only'
import Anthropic from '@anthropic-ai/sdk'
import { leerTextoMenu, aFraseNormal, esFechaValida, type BorradorMenu, type Restaurante } from '@/lib/menu-del-dia'

export type Extraido = BorradorMenu & { avisos: string[]; origen: 'texto' | 'ia' }

// Word (.docx): texto sin IA.
async function textoDeDocx(buf: Buffer): Promise<string> {
  const mammoth = await import('mammoth')
  const { value } = await mammoth.extractRawText({ buffer: buf })
  return value
}

// PDF con texto (el que sale de "Guardar como PDF" en Word): texto sin IA.
async function textoDePdf(buf: Buffer): Promise<string> {
  const { getDocumentProxy, extractText } = await import('unpdf')
  const pdf = await getDocumentProxy(new Uint8Array(buf))
  const { text } = await extractText(pdf, { mergePages: true })
  return Array.isArray(text) ? text.join('\n') : text
}

// ---------- Foto, captura o PDF escaneado: con IA (opcional) ----------
// Solo funciona si en Netlify existe ANTHROPIC_API_KEY. Sin ella, se pide escribir el menú a mano.
// Coste aproximado: céntimos por foto. El resultado SIEMPRE pasa por la pantalla de revisión.

export const iaDisponible = () => Boolean(process.env.ANTHROPIC_API_KEY)

const ESQUEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['fecha', 'primeros', 'segundos', 'postres', 'precio', 'incluye', 'notas', 'es_menu'],
  properties: {
    es_menu: { type: 'boolean', description: 'false si la imagen no es un menú del día' },
    fecha: { type: 'string', description: 'AAAA-MM-DD tal como aparece en el menú, o cadena vacía si no aparece' },
    primeros: { type: 'array', items: { type: 'string' } },
    segundos: { type: 'array', items: { type: 'string' } },
    postres: { type: 'array', items: { type: 'string' } },
    precio: { type: 'string', description: 'Ejemplo: 16,90 €. Vacío si no aparece' },
    incluye: { type: 'string', description: 'Lo que incluye el menú (pan, bebida, postre o café…). Vacío si no aparece' },
    notas: { type: 'array', items: { type: 'string' } },
  },
} as const

const INSTRUCCIONES = `Eres el asistente que pasa a la web el menú del día de un restaurante español.
Transcribe EXACTAMENTE lo que pone en el documento adjunto, sin añadir, inventar ni completar platos.
Escribe cada plato en minúsculas con la primera letra en mayúscula y con sus tildes (JAMON -> jamón).
Si algo no se lee bien, transcribe lo que veas: una persona lo revisará antes de publicarlo.
Si no aparece la fecha, deja "fecha" vacía. Hoy es {HOY} (hora de Madrid), por si el menú no indica el año.`

async function leerConIa(
  bloque: Anthropic.Messages.ImageBlockParam | Anthropic.Messages.DocumentBlockParam,
  hoy: string,
): Promise<BorradorMenu & { avisos: string[] }> {
  const client = new Anthropic()
  const respuesta = await client.beta.messages.create({
    model: process.env.MENU_IA_MODELO || 'claude-opus-5-5',
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: ESQUEMA } },
    system: INSTRUCCIONES.replace('{HOY}', hoy),
    messages: [{ role: 'user', content: [bloque, { type: 'text', text: 'Transcribe este menú del día.' }] }],
  })
  if (respuesta.stop_reason === 'refusal') throw new Error('La IA no ha podido leer el archivo.')
  const texto = respuesta.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('')
  const d = JSON.parse(texto) as BorradorMenu & { es_menu: boolean }
  const avisos = ['Leído con IA a partir de una imagen: revisa cada plato con cuidado.']
  if (!d.es_menu) avisos.unshift('La IA dice que esto no parece un menú del día.')
  return {
    fecha: esFechaValida(d.fecha) ? d.fecha : '',
    precio: d.precio || '',
    primeros: (d.primeros || []).map(aFraseNormal).filter(Boolean),
    segundos: (d.segundos || []).map(aFraseNormal).filter(Boolean),
    postres: (d.postres || []).map(aFraseNormal).filter(Boolean),
    incluye: d.incluye ? aFraseNormal(d.incluye) : '',
    notas: (d.notas || []).map(aFraseNormal).filter(Boolean),
    avisos,
  }
}

const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const

export class ErrorMenu extends Error {}

export async function extraerMenu(archivo: File, r: Restaurante, hoy: string): Promise<Extraido> {
  const buf = Buffer.from(await archivo.arrayBuffer())
  const nombre = archivo.name.toLowerCase()
  const tipo = archivo.type

  const esDocx = nombre.endsWith('.docx') || tipo.includes('wordprocessingml')
  const esPdf = nombre.endsWith('.pdf') || tipo === 'application/pdf'
  const esImagen = (TIPOS_IMAGEN as readonly string[]).includes(tipo)

  if (nombre.endsWith('.doc') && !esDocx) {
    throw new ErrorMenu('Ese Word es del formato antiguo (.doc). Guárdalo como .docx o como PDF y vuelve a subirlo.')
  }

  if (esDocx || esPdf) {
    const texto = esDocx ? await textoDeDocx(buf) : await textoDePdf(buf)
    const leido = leerTextoMenu(texto, r)
    if (leido.primeros.length + leido.segundos.length > 0) return { ...leido, origen: 'texto' }
    // PDF escaneado (sin texto): probar con IA si está activada.
    if (esPdf && iaDisponible()) {
      const ia = await leerConIa(
        { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: buf.toString('base64') } },
        hoy,
      )
      return completarHabituales({ ...ia, origen: 'ia' }, r)
    }
    return { ...leido, origen: 'texto' }
  }

  if (esImagen) {
    if (!iaDisponible()) {
      throw new ErrorMenu('Las fotos aún no están activadas. Sube el Word o el PDF, o escribe el menú a mano.')
    }
    const ia = await leerConIa(
      {
        type: 'image',
        source: { type: 'base64', media_type: tipo as (typeof TIPOS_IMAGEN)[number], data: buf.toString('base64') },
      },
      hoy,
    )
    return completarHabituales({ ...ia, origen: 'ia' }, r)
  }

  throw new ErrorMenu('Formato no admitido. Sube un Word (.docx), un PDF o una foto.')
}

function completarHabituales(e: Extraido, r: Restaurante): Extraido {
  if (!e.fecha) e.avisos.push('No he encontrado la fecha: elígela abajo.')
  if (!e.precio) e.precio = r.precioHabitual
  if (!e.incluye) e.incluye = r.incluyeHabitual
  return e
}
