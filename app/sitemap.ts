import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const rutas = ['', '/carta', '/menu-del-dia', '/grupos', '/contacto', '/aviso-legal', '/privacidad', '/cookies']
  return rutas.map((r) => ({
    url: `${SITE.url}${r}`,
    lastModified: new Date(),
    changeFrequency: r === '/menu-del-dia' ? 'daily' : r === '/carta' ? 'weekly' : 'monthly',
    priority: r === '' ? 1 : r === '/carta' || r === '/menu-del-dia' ? 0.9 : r === '/grupos' ? 0.8 : 0.5,
  }))
}
