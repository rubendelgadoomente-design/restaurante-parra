import { NextResponse } from 'next/server'
import { esSlugValido, fechaHoyMadrid } from '@/lib/menu-del-dia'
import { leerMenu } from '@/lib/menu-store'

export const dynamic = 'force-dynamic'

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, OPTIONS' }

// JSON público con el menú de HOY (hora de Madrid), para otras webs (p. ej. "Menús de hoy" de la Asociación).
// GET /api/menu/parra  ->  { hoy: "2026-12-03", menu: {...} | null }
export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  if (!esSlugValido(params.slug))
    return NextResponse.json({ error: 'Restaurante desconocido.' }, { status: 404, headers: CORS })
  const hoy = fechaHoyMadrid()
  const menu = await leerMenu(params.slug, hoy)
  return NextResponse.json(
    { hoy, menu },
    { headers: { ...CORS, 'cache-control': 'public, max-age=60' } },
  )
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}
