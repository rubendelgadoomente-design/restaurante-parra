import { Phone, ArrowRight } from 'lucide-react'
import MenuDelDia from '@/components/MenuDelDia'
import ReservationButton from '@/components/ReservationButton'
import { SITE } from '@/lib/site'

// Se regenera al publicar un menú y, como mucho, cada 5 minutos.
export const revalidate = 300
// Página estática (ISR) aunque lea el menú de Netlify Blobs sin caché: sin esto, Next.js la
// pasa a dinámica al regenerarla y Netlify devuelve un error 500.
export const dynamic = 'force-static'

export const metadata = {
  title: 'Menú del día en Manzanares el Real',
  alternates: { canonical: '/menu-del-dia' },
  description: `Menú del día de Restaurante Parra en Manzanares el Real, de martes a viernes: primero, segundo, pan, bebida y postre o café por ${SITE.menuDelDia.precio}.`,
}

export default function MenuDelDiaPage() {
  return (
    <main className="min-h-screen bg-[#fdfbf7] pt-24 pb-24 px-4 md:px-6">
      <div className="max-w-3xl mx-auto space-y-10">
        <header className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-800">De martes a viernes · {SITE.menuDelDia.precio}</span>
          <h1 className="text-4xl md:text-5xl font-serif font-bold">Menú del día</h1>
          <p className="text-zinc-600 max-w-xl mx-auto">
            Cocina casera que cambia cada día: elige primero y segundo. Incluye pan, una bebida y postre o café.
          </p>
        </header>

        <MenuDelDia />

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <ReservationButton
            label="Reservar mesa"
            className="bg-zinc-900 hover:bg-zinc-800 text-white px-6 py-3.5 rounded-sm font-bold text-xs uppercase tracking-widest transition text-center"
          />
          <a
            href={SITE.telefonoHref}
            className="inline-flex items-center justify-center gap-2 border border-zinc-300 hover:border-zinc-900 px-6 py-3.5 rounded-sm font-bold text-xs uppercase tracking-widest transition"
          >
            <Phone size={14} /> {SITE.telefono}
          </a>
        </div>
        <p className="text-center text-sm text-zinc-500">
          Los menús son individuales (uno por comensal). Para alergias, pregunta en sala.{' '}
          <a href="/carta" className="inline-flex items-center gap-1 font-semibold text-amber-900 hover:text-amber-700">
            Ver la carta <ArrowRight size={14} />
          </a>
        </p>
      </div>
    </main>
  )
}
