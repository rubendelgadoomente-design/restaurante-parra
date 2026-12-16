import { CARTA_VINOS } from '@/lib/vinos'

// Carta de vinos en formato carta clásica (opción A, elegida el 16/12/2026): una sola columna centrada, como la carta impresa,
// con puntos guía hasta el precio. La copa y la media botella solo salen cuando existen.
export default function BodegaClasica() {
  return (
    <section id="vinos" className="scroll-mt-24">
      <div className="max-w-2xl mx-auto bg-white border border-amber-900/15 shadow-sm rounded-sm px-6 py-10 md:px-14 md:py-14">
        <div className="text-center space-y-2 mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-amber-800">Bodega</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-zinc-900">Carta de vinos</h2>
          <div className="flex items-center justify-center gap-3 text-amber-700/60 pt-1">
            <span className="h-px w-12 bg-current" />
            <span className="text-lg">❦</span>
            <span className="h-px w-12 bg-current" />
          </div>
        </div>
        <div className="space-y-10">
          {CARTA_VINOS.map((grupo) => (
            <div key={grupo.titulo}>
              <h3 className="font-serif text-2xl font-bold text-red-800 text-center mb-5">{grupo.titulo}</h3>
              <div className="space-y-6">
                {grupo.subgrupos.map((sub, i) => (
                  <div key={sub.titulo ?? i}>
                    {sub.titulo && (
                      <h4 className="text-sm font-bold uppercase tracking-widest text-red-800/80 mb-2">{sub.titulo}</h4>
                    )}
                    <ul className="space-y-3">
                      {sub.vinos.map((v) => (
                        <li key={v.nombre + (v.zona ?? '')}>
                          <div className="flex items-baseline gap-2 text-base md:text-lg">
                            <span className="font-serif italic text-zinc-900">
                              {v.zona && <span className="not-italic text-zinc-500">{v.zona}: </span>}
                              {v.nombre}
                            </span>
                            <span className="flex-1 border-b border-dotted border-zinc-400 translate-y-[-4px] min-w-4" />
                            <span className="font-serif font-bold text-zinc-900 tabular-nums whitespace-nowrap">{v.botella}</span>
                          </div>
                          {(v.copa || v.media) && (
                            <p className="text-sm text-zinc-600 mt-0.5">
                              {v.copa && <>Copa {v.copa}</>}
                              {v.copa && v.media && ' · '}
                              {v.media && <>Media botella (3/8) {v.media}</>}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-zinc-500 text-center mt-12">Precios por botella, IVA incluido. Todos nuestros vinos contienen sulfitos.</p>
      </div>
    </section>
  )
}
