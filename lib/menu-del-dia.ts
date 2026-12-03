// Menú del día: tipos, restaurantes, fechas en hora de Madrid y lectura del texto del menú.
// Sin dependencias de servidor: lo usan tanto la web como la página privada /subir-menu.
//
// Pensado para varios restaurantes (clave restaurante + fecha, PIN por restaurante, JSON público)
// para poder reutilizarlo en "Menús de hoy" de la web de la Asociación de Comerciantes.

import { SITE, direccionCompleta } from '@/lib/site'

export type MenuDia = {
  restaurante: string
  slug: string
  fecha: string // AAAA-MM-DD (día del menú, hora de Madrid)
  precio: string // "16,90 €"
  primeros: string[]
  segundos: string[]
  postres: string[] // casi siempre vacío: en Parra el postre va en "incluye"
  incluye: string // "Pan, 1 bebida, postre o café"
  notas: string[] // "Algunos platos se pueden terminar durante el servicio", etc.
  foto: string | null // reservado para la foto del menú (redes / portal); de momento null
  telefono: string
  web: string
  direccion: string
  publicadoEn?: string // ISO, lo pone el servidor
}

// Lo que se revisa y edita en /subir-menu antes de publicar.
export type BorradorMenu = Pick<MenuDia, 'fecha' | 'precio' | 'primeros' | 'segundos' | 'postres' | 'incluye' | 'notas'>

export type Restaurante = {
  slug: string
  nombre: string
  telefono: string
  telefonoHref: string
  web: string
  direccion: string
  precioHabitual: string
  incluyeHabitual: string
  notaHabitual: string
  // Días con menú del día (0 = domingo … 6 = sábado).
  diasMenu: number[]
  diasCerrado: number[]
}

export const RESTAURANTES: Record<string, Restaurante> = {
  parra: {
    slug: 'parra',
    nombre: SITE.nombre,
    telefono: SITE.telefono,
    telefonoHref: SITE.telefonoHref,
    web: SITE.url,
    direccion: direccionCompleta,
    precioHabitual: SITE.menuDelDia.precio,
    incluyeHabitual: 'Pan, 1 bebida, postre o café',
    notaHabitual: 'Algunos platos se pueden terminar durante el servicio',
    diasMenu: [2, 3, 4, 5], // martes a viernes
    diasCerrado: [1], // lunes
  },
}

export const esSlugValido = (slug: unknown): slug is string =>
  typeof slug === 'string' && Object.prototype.hasOwnProperty.call(RESTAURANTES, slug)

// ---------- Fechas (siempre en hora de Madrid) ----------

export function fechaHoyMadrid(ahora: Date = new Date()): string {
  // en-CA da AAAA-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(ahora)
}

export const esFechaValida = (f: unknown): f is string =>
  typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(`${f}T12:00:00Z`))

export const diaSemana = (fecha: string) => new Date(`${fecha}T12:00:00Z`).getUTCDay()

export function fechaLarga(fecha: string): string {
  // "jueves, 3 de diciembre"
  return new Intl.DateTimeFormat('es-ES', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${fecha}T12:00:00Z`))
}

// ---------- Lectura del texto del menú (Word o PDF con texto, sin IA) ----------

const MESES: Record<string, number> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7,
  agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
}

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')

// Tildes que se pierden al escribir en mayúsculas (y alguna errata repetida). Solo palabras sin ambigüedad.
const TILDES: Record<string, string> = {
  jamon: 'jamón', clasica: 'clásica', clasico: 'clásico', menu: 'menú', menus: 'menús', cafe: 'café',
  salmon: 'salmón', atun: 'atún', limon: 'limón', melon: 'melón', pure: 'puré', judias: 'judías',
  albondigas: 'albóndigas', pimenton: 'pimentón', champinones: 'champiñones', champinon: 'champiñón',
  calabacin: 'calabacín', jabali: 'jabalí', lacon: 'lacón', rinon: 'riñón', rinones: 'riñones',
  cordon: 'cordón', pate: 'paté', tipica: 'típica', tipico: 'típico', guarnicion: 'guarnición',
  pinones: 'piñones', pina: 'piña', castana: 'castaña', castanas: 'castañas', higado: 'hígado',
  canonigos: 'canónigos', espanola: 'española', espanol: 'español', lasana: 'lasaña',
  azucar: 'azúcar', arandanos: 'arándanos', bonito: 'bonito', jamones: 'jamones', crema: 'crema',
  frances: 'francés', francesa: 'francesa', alioli: 'alioli', cana: 'caña', cazon: 'cazón',
  croqueras: 'croquetas', perdiz: 'perdiz', carrilleras: 'carrilleras', rape: 'rape', merluza: 'merluza', tortilla: 'tortilla',
}

function arreglarPalabra(p: string): string {
  const base = sinTildes(p.toLowerCase())
  return TILDES[base] ?? p
}

// "CREMA DE CALABAZA CON VIRUTAS DE JAMON" -> "Crema de calabaza con virutas de jamón"
export function aFraseNormal(s: string): string {
  const limpio = s.replace(/\s+/g, ' ').trim()
  if (!limpio) return ''
  const letras = limpio.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '')
  const enMayusculas = letras.length > 0 && letras === letras.toUpperCase()
  let t = enMayusculas ? limpio.toLowerCase() : limpio
  if (enMayusculas) t = t.replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g, arreglarPalabra)
  return t.charAt(0).toUpperCase() + t.slice(1)
}

const quitarViñeta = (l: string) => l.replace(/^[•·●▪■◦\-–—*]\s*/, '').replace(/^[•·●▪■◦*]+/, '').trim()

function leerFecha(texto: string): string | null {
  const t = sinTildes(texto.toLowerCase())
  const m = t.match(/(\d{1,2})\s*(?:de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)s?\s*(?:de[l]?\s+)?(\d{4})?/)
  if (m) {
    const dia = Number(m[1])
    const mes = MESES[m[2]]
    const anio = m[3] ? Number(m[3]) : Number(fechaHoyMadrid().slice(0, 4))
    if (dia >= 1 && dia <= 31) return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
  }
  const n = t.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})\b/)
  if (n) {
    const anio = n[3].length === 2 ? 2000 + Number(n[3]) : Number(n[3])
    return `${anio}-${n[2].padStart(2, '0')}-${n[1].padStart(2, '0')}`
  }
  return null
}

function leerPrecio(texto: string): string | null {
  const m = texto.match(/(\d{1,3})\s*[,.]\s*(\d{2})\s*€/) || texto.match(/(\d{1,3})\s*€/)
  if (!m) return null
  return m[2] ? `${m[1]},${m[2]} €` : `${m[1]} €`
}

// Lee el texto de un menú con el formato habitual:
//   MENU / JUEVES 03 DE DICIEMBRE DE 2026 / PRIMEROS / ... / SEGUNDOS / ... /
//   (ALGUNOS PLATOS SE PUEDEN TERMINAR...) / INCLUIDO EN EL MENU- PAN, 1 BEBIDA, POSTRE O CAFE /
//   PRECIO POR PERSONA ……16,90€ PVP / LOS MENUS SON INDIVIDUALES (...)
// Devuelve un borrador para revisar: nunca se publica sin pasar por la pantalla de revisión.
export function leerTextoMenu(texto: string, r: Restaurante): BorradorMenu & { avisos: string[] } {
  const avisos: string[] = []
  const lineas = texto
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => quitarViñeta(l.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()))
    .filter(Boolean)

  const b: BorradorMenu = {
    fecha: '',
    precio: '',
    primeros: [],
    segundos: [],
    postres: [],
    incluye: '',
    notas: [],
  }
  let seccion: 'primeros' | 'segundos' | 'postres' | null = null

  for (const linea of lineas) {
    const plano = sinTildes(linea.toLowerCase()).replace(/[:.]+$/, '').trim()

    if (/^(menu|menu del dia)$/.test(plano)) continue
    if (/^(primeros?( platos?)?|1[ºo°]s?)$/.test(plano)) { seccion = 'primeros'; continue }
    if (/^(segundos?( platos?)?|2[ºo°]s?)$/.test(plano)) { seccion = 'segundos'; continue }
    if (/^(postres?)$/.test(plano)) { seccion = 'postres'; continue }

    if (!b.fecha && /(lunes|martes|miercoles|jueves|viernes|sabado|domingo|\d{1,2}\s*(de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)|\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})/.test(plano) && !seccion) {
      const f = leerFecha(linea)
      if (f) { b.fecha = f; continue }
    }
    if (/precio|pvp|€/.test(plano)) {
      const p = leerPrecio(linea)
      if (p) b.precio = p
      seccion = null
      continue
    }
    if (/^\(?\s*incluid[oa]/.test(plano) || /incluye/.test(plano)) {
      const resto = linea.replace(/^\(?\s*incluid[oa]s?\s*(en\s+el\s+men[uú])?\s*[-:–—]?\s*|^.*?incluye\s*[-:–—]?\s*/i, '').replace(/\)$/, '')
      b.incluye = aFraseNormal(resto)
      seccion = null
      continue
    }
    // Notas entre paréntesis o frases de aviso
    if (/^\(.*\)$/.test(linea) || /se pueden terminar|individual|consult|alergen|iva incluido/.test(plano)) {
      const nota = /^\(.*\)$/.test(linea) ? linea.slice(1, -1) : linea
      b.notas.push(aFraseNormal(nota.replace(/\(\s*/g, '(').replace(/\s*\)/g, ')')))
      continue
    }
    if (seccion) {
      b[seccion].push(aFraseNormal(linea))
    }
  }

  if (!b.fecha) avisos.push('No he encontrado la fecha: elígela abajo.')
  if (b.primeros.length === 0) avisos.push('No he encontrado los primeros.')
  if (b.segundos.length === 0) avisos.push('No he encontrado los segundos.')
  if (!b.precio) b.precio = r.precioHabitual
  else if (b.precio !== r.precioHabitual) avisos.push(`El precio es ${b.precio} (lo habitual es ${r.precioHabitual}). Compruébalo.`)
  if (!b.incluye) b.incluye = r.incluyeHabitual
  return { ...b, avisos }
}

// ---------- Validación (la usa el servidor antes de guardar) ----------

const textoCorto = (v: unknown, max = 140) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
const lista = (v: unknown, maxItems = 12) =>
  Array.isArray(v) ? v.map((x) => textoCorto(x)).filter(Boolean).slice(0, maxItems) : []

export function limpiarBorrador(v: unknown): { ok: true; borrador: BorradorMenu } | { ok: false; error: string } {
  if (!v || typeof v !== 'object') return { ok: false, error: 'Menú vacío.' }
  const o = v as Record<string, unknown>
  const borrador: BorradorMenu = {
    fecha: textoCorto(o.fecha, 10),
    precio: textoCorto(o.precio, 20),
    primeros: lista(o.primeros),
    segundos: lista(o.segundos),
    postres: lista(o.postres),
    incluye: textoCorto(o.incluye, 200),
    notas: lista(o.notas, 6).map((n) => n.slice(0, 200)),
  }
  if (!esFechaValida(borrador.fecha)) return { ok: false, error: 'Falta la fecha del menú.' }
  if (borrador.primeros.length === 0 || borrador.segundos.length === 0)
    return { ok: false, error: 'Tiene que haber al menos un primero y un segundo.' }
  if (!borrador.precio) return { ok: false, error: 'Falta el precio.' }
  return { ok: true, borrador }
}

export function completarMenu(b: BorradorMenu, r: Restaurante): MenuDia {
  return {
    restaurante: r.nombre,
    slug: r.slug,
    ...b,
    foto: null,
    telefono: r.telefono,
    web: r.web,
    direccion: r.direccion,
  }
}
