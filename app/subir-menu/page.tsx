import SubirMenu from '@/components/SubirMenu'
import { RESTAURANTES, esSlugValido } from '@/lib/menu-del-dia'

// Página privada (protegida con PIN) para que el restaurante suba el menú del día.
// No sale en el menú de la web ni en Google.
export const metadata = {
  title: 'Subir menú del día',
  robots: { index: false, follow: false },
}

export default function SubirMenuPage({ searchParams }: { searchParams: { r?: string } }) {
  const slug = esSlugValido(searchParams.r) ? searchParams.r : 'parra'
  return (
    <main className="min-h-screen bg-[#fdfbf7] pt-24 pb-24 px-4">
      <SubirMenu restaurante={RESTAURANTES[slug]} />
    </main>
  )
}
