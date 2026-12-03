import MenuDelDiaVista from '@/components/MenuDelDiaVista'
import { RESTAURANTES, fechaHoyMadrid } from '@/lib/menu-del-dia'
import { leerMenu } from '@/lib/menu-store'

// Bloque del menú del día (servidor). Lee el menú de hoy de Netlify Blobs.
export default async function MenuDelDia({ slug = 'parra', oscuro = false }: { slug?: string; oscuro?: boolean }) {
  const hoy = fechaHoyMadrid()
  const menu = await leerMenu(slug, hoy)
  return <MenuDelDiaVista menu={menu} hoyServidor={hoy} restaurante={RESTAURANTES[slug]} oscuro={oscuro} />
}
