import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { RESTAURANTES, esSlugValido, esFechaValida, limpiarBorrador, completarMenu, type MenuDia } from '@/lib/menu-del-dia'
import { comprobarPin, mensajePin, guardarMenu, borrarMenu, mensajeErrorAlmacen } from '@/lib/menu-store'

export const dynamic = 'force-dynamic'

function refrescarWeb() {
  revalidatePath('/')
  revalidatePath('/menu-del-dia')
}

// Hueco para las redes (Make): si existe MENU_WEBHOOK_URL, se le manda el menú publicado.
// De momento no está configurado, así que no hace nada.
async function avisarWebhook(menu: MenuDia) {
  const url = process.env.MENU_WEBHOOK_URL
  if (!url) return
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(menu),
      signal: AbortSignal.timeout(4000),
    })
  } catch (e) {
    console.error('[menu] webhook falló', e instanceof Error ? e.message : e)
  }
}

// Publica (o sustituye) el menú de una fecha, después de revisarlo en /subir-menu.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { pin?: string; slug?: string; menu?: unknown }
  if (!esSlugValido(body.slug)) return NextResponse.json({ error: 'Restaurante desconocido.' }, { status: 400 })
  const r = await comprobarPin(body.slug, body.pin)
  if (r !== 'ok') return NextResponse.json({ error: mensajePin[r].error }, { status: mensajePin[r].status })

  const limpio = limpiarBorrador(body.menu)
  if (!limpio.ok) return NextResponse.json({ error: limpio.error }, { status: 400 })

  const menu: MenuDia = { ...completarMenu(limpio.borrador, RESTAURANTES[body.slug]), publicadoEn: new Date().toISOString() }
  try {
    await guardarMenu(menu)
  } catch (e) {
    console.error('[menu] no se pudo guardar', e)
    return NextResponse.json({ error: `No se ha guardado. ${mensajeErrorAlmacen(e)}` }, { status: 503 })
  }
  refrescarWeb()
  await avisarWebhook(menu)
  return NextResponse.json({ ok: true, menu })
}

// Quita el menú de una fecha (por ejemplo, si se publicó por error).
export async function DELETE(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { pin?: string; slug?: string; fecha?: string }
  if (!esSlugValido(body.slug)) return NextResponse.json({ error: 'Restaurante desconocido.' }, { status: 400 })
  const r = await comprobarPin(body.slug, body.pin)
  if (r !== 'ok') return NextResponse.json({ error: mensajePin[r].error }, { status: mensajePin[r].status })
  if (!esFechaValida(body.fecha)) return NextResponse.json({ error: 'Fecha no válida.' }, { status: 400 })
  try {
    await borrarMenu(body.slug, body.fecha)
  } catch (e) {
    console.error('[menu] no se pudo borrar', e)
    return NextResponse.json({ error: `No se ha quitado. ${mensajeErrorAlmacen(e)}` }, { status: 503 })
  }
  refrescarWeb()
  return NextResponse.json({ ok: true })
}
