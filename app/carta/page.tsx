import Image from 'next/image'
import { getMenu, MENU_ES_EJEMPLO, CARTA_ACTUALIZADA } from '@/lib/menu'
import { PLATOS_DESTACADOS } from '@/lib/destacados'
import MenuExplorer from '@/components/MenuExplorer'
import { CARTA_VINOS } from '@/lib/vinos'

export const metadata = {
  title: 'Carta: carnes de Guadarrama, arroces y cocina castellana',
  alternates: { canonical: '/carta' },
  description: 'Descubre nuestra propuesta gastronómica. Carnes de la Sierra de Guadarrama, arroces por encargo, raciones, postres caseros y carta de vinos desde 1973.',
}

export default async function CartaPage() {
  const menuItems = await getMenu()

  return (
    <main className="min-h-screen bg-[#fdfbf7] pt-24 pb-24 px-4 md:px-6">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Cabecera Editorial */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-block bg-amber-500/10 text-amber-800 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
            Gastronomía Serrana
          </div>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-zinc-900 tracking-tight">
            Nuestra Carta
          </h1>
          <p className="text-zinc-600 text-base md:text-lg leading-relaxed">
            Platos elaborados al momento con ingredientes seleccionados de la Sierra de Guadarrama y de productores de confianza.
          </p>
          <div className="w-16 h-0.5 bg-amber-600 mx-auto" />
        </div>

        {MENU_ES_EJEMPLO && (
          <div className="border-2 border-red-500 bg-red-50 text-red-800 p-4 rounded text-sm font-semibold text-center">
            CARTA DE EJEMPLO: platos, precios y alérgenos inventados. No publicar hasta cargar la carta real de Parra
            (variable NEXT_PUBLIC_GOOGLE_SHEET_CSV_URL).
          </div>
        )}

        {/* Nuestros imprescindibles (lib/destacados.ts). La foto solo aparece si el plato tiene imagen. */}
        {PLATOS_DESTACADOS.length > 0 && (
          <section className="space-y-6">
            <div className="text-center space-y-1">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-zinc-900">
                Nuestros imprescindibles
              </h2>
              <p className="text-sm text-zinc-500">
                Los platos que definen nuestra cocina en Manzanares el Real
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {PLATOS_DESTACADOS.map((plato, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-lg border border-gray-200/80 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                >
                  {plato.imagen ? (
                    <div className="relative h-44 w-full bg-zinc-100">
                      <Image
                        src={plato.imagen}
                        alt={plato.nombre}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-1 w-full bg-amber-500" />
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <h3 className="font-serif font-bold text-base text-zinc-900">{plato.nombre}</h3>
                      {plato.descripcion && (
                        <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{plato.descripcion}</p>
                      )}
                    </div>
                    <div className="font-serif font-bold text-amber-950 text-sm">
                      {plato.precio}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Explorador de carta interactivo */}
        <MenuExplorer initialItems={menuItems} />

        {/* Bodega: carta de vinos (lib/vinos.ts). Va aparte de la carta para no mezclarse con sus filtros. */}
        {CARTA_VINOS.length > 0 && (
          <section id="vinos" className="scroll-mt-24 space-y-8">
            <div className="text-center space-y-1">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-zinc-900">Bodega</h2>
              <p className="text-sm text-zinc-500">Nuestra carta de vinos</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {CARTA_VINOS.map((grupo) => (
                <div key={grupo.titulo} className="bg-white rounded-lg border border-gray-200/80 shadow-sm p-5 space-y-4">
                  <div className="flex items-baseline justify-between border-b border-amber-600/30 pb-2">
                    <h3 className="font-serif text-xl font-bold text-amber-950">{grupo.titulo}</h3>
                    <div className="flex gap-4 text-[11px] uppercase tracking-wider text-zinc-500">
                      <span className="w-16 text-right">Botella</span>
                      <span className="w-12 text-right">Copa</span>
                    </div>
                  </div>
                  {grupo.subgrupos.map((sub, i) => (
                    <div key={sub.titulo ?? i} className="space-y-2">
                      {sub.titulo && (
                        <h4 className="text-xs font-bold uppercase tracking-widest text-amber-800">{sub.titulo}</h4>
                      )}
                      <ul className="space-y-2">
                        {sub.vinos.map((vino) => (
                          <li key={vino.nombre + (vino.zona ?? '')} className="flex items-baseline justify-between gap-3 text-sm">
                            <div className="min-w-0">
                              <span className="text-zinc-900">
                                {vino.zona && <span className="text-zinc-500">{vino.zona}: </span>}
                                {vino.nombre}
                              </span>
                              {vino.media && (
                                <span className="block text-xs text-zinc-500">Media botella (3/8): {vino.media}</span>
                              )}
                            </div>
                            <div className="flex gap-4 shrink-0 font-serif font-bold text-amber-950 tabular-nums">
                              <span className="w-16 text-right">{vino.botella}</span>
                              <span className="w-12 text-right text-zinc-700">{vino.copa ?? '–'}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-500 text-center">Todos nuestros vinos contienen sulfitos.</p>
          </section>
        )}

        <div className="text-xs text-zinc-500 space-y-1 text-center max-w-2xl mx-auto">
          <p>
            <strong>Alérgenos:</strong> si tienes alguna alergia o intolerancia, infórmanos antes de pedir.
            Elaboramos los platos en una cocina común, por lo que no podemos garantizar la ausencia total de trazas.
          </p>
          <p>IVA incluido. Carta actualizada el {CARTA_ACTUALIZADA}. Los precios pueden variar.</p>
        </div>
      </div>
    </main>
  )
}
