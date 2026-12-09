import { NextResponse } from 'next/server'
import { esSlugValido, fechaHoyMadrid } from '@/lib/menu-del-dia'
import { comprobarPin, mensajePin, leerMenu, comprobarAlmacen } from '@/lib/menu-store'
import { iaDisponible } from '@/lib/menu-extraer'

export const dynamic = 'force-dynamic'

// Comprueba el PIN y devuelve el menú de hoy si ya está publicado.
export async function POST(req: Request) {
  const { pin, slug } = (await req.json().catch(() => ({}))) as { pin?: string; slug?: string }
  if (!esSlugValido(slug)) return NextResponse.json({ error: 'Restaurante desconocido.' }, { status: 400 })
  const r = await comprobarPin(slug, pin)
  if (r !== 'ok') return NextResponse.json({ error: mensajePin[r].error }, { status: mensajePin[r].status })
  const hoy = fechaHoyMadrid()
  const errorAlmacen = await comprobarAlmacen()
  const menuHoy = errorAlmacen ? null : await leerMenu(slug, hoy)
  return NextResponse.json({ ok: true, hoy, menuHoy, fotos: iaDisponible(), errorAlmacen })
}
