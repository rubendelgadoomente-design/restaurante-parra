import { NextResponse } from 'next/server'
import { RESTAURANTES, esSlugValido, fechaHoyMadrid } from '@/lib/menu-del-dia'
import { comprobarPin, mensajePin } from '@/lib/menu-store'
import { extraerMenu, ErrorMenu } from '@/lib/menu-extraer'

export const dynamic = 'force-dynamic'
export const maxDuration = 26

const MAX_BYTES = 4 * 1024 * 1024

// Recibe el Word, PDF o foto y devuelve un BORRADOR para revisar. No publica nada.
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null)
  if (!form) return NextResponse.json({ error: 'No ha llegado el archivo.' }, { status: 400 })
  const slug = form.get('slug')
  if (!esSlugValido(slug)) return NextResponse.json({ error: 'Restaurante desconocido.' }, { status: 400 })
  const r = await comprobarPin(slug, form.get('pin'))
  if (r !== 'ok') return NextResponse.json({ error: mensajePin[r].error }, { status: mensajePin[r].status })

  const archivo = form.get('archivo')
  if (!(archivo instanceof File) || archivo.size === 0)
    return NextResponse.json({ error: 'No ha llegado el archivo.' }, { status: 400 })
  if (archivo.size > MAX_BYTES)
    return NextResponse.json({ error: 'El archivo es demasiado grande (máximo 4 MB).' }, { status: 413 })

  try {
    const borrador = await extraerMenu(archivo, RESTAURANTES[slug], fechaHoyMadrid())
    return NextResponse.json({ ok: true, borrador })
  } catch (e) {
    if (e instanceof ErrorMenu) return NextResponse.json({ error: e.message }, { status: 422 })
    console.error('[menu] error al leer el archivo', e)
    return NextResponse.json(
      { error: 'No he podido leer el archivo. Prueba con otro formato o escríbelo a mano.' },
      { status: 500 },
    )
  }
}
