import Image from 'next/image'
import { ArrowRight, Flame, Beef, UtensilsCrossed, Star, Mountain, Castle, Clock, CalendarCheck, ShieldCheck, Phone } from 'lucide-react'
import ReservationButton from '@/components/ReservationButton'
import { SITE, VALORACION } from '@/lib/site'
import { RECORRIDO, COMEDORES } from '@/lib/galeria'
import MenuDelDia from '@/components/MenuDelDia'

// La portada enseña el menú del día: se regenera al publicarlo y, como mucho, cada 5 minutos.
export const revalidate = 300
// Página estática (ISR) aunque lea el menú de Netlify Blobs sin caché: sin esto, Next.js la
// pasa a dinámica al regenerarla y Netlify devuelve un error 500.
export const dynamic = 'force-static'

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fdfbf7] text-zinc-900">
      {/* 1. HERO INMERSIVO */}
      <section className="relative min-h-[90vh] flex items-center justify-center bg-zinc-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-black/40 z-10" />
        <Image
          src="/img/local/fachada.webp"
          alt="Fachada y terraza de Restaurante Parra en Manzanares el Real"
          fill
          priority
          sizes="100vw"
          className="object-cover scale-105 opacity-60"
        />
        
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto space-y-6 pt-16">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-amber-300 text-xs tracking-widest uppercase font-medium">
            <Flame size={14} className="text-amber-400" />
            Desde 1973 · Tradición Castellana
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight leading-tight drop-shadow-md break-words">
            El sabor auténtico <br className="hidden sm:inline" /> de la Sierra
            <span className="block mt-3 text-base sm:text-xl md:text-2xl font-sans font-medium tracking-wide text-amber-300">
              Restaurante en Manzanares el Real
            </span>
          </h1>

          <p className="text-base sm:text-xl md:text-2xl text-zinc-300 font-light max-w-2xl mx-auto leading-relaxed">
            Carnes de la Sierra de Guadarrama, arroces por encargo y cocina castellana en el corazón de Manzanares el Real.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <ReservationButton
              label="Reservar Mesa"
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 px-8 py-4 rounded-sm font-bold text-sm tracking-widest uppercase transition-all shadow-xl hover:shadow-amber-500/20 text-center"
            />
            <a 
              href="/carta" 
              className="w-full sm:w-auto border border-white/30 hover:border-white hover:bg-white/10 text-white px-8 py-4 rounded-sm font-bold text-sm tracking-widest uppercase transition-all flex items-center justify-center gap-2"
            >
              Ver Nuestra Carta <ArrowRight size={16} />
            </a>
          </div>

          {/* Valoración de Google (texto sobrio, sin widgets ni sellos de terceros) */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 text-xs text-zinc-400">
            <a
              href={VALORACION.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-white transition"
            >
              <Star size={14} fill="currentColor" className="text-amber-400" aria-hidden="true" />
              <span>
                <span className="font-semibold text-white">{VALORACION.nota} en Google</span> · más de {VALORACION.resenas} reseñas
              </span>
            </a>
            <span className="hidden sm:inline text-zinc-600">•</span>
            <span className="text-zinc-400">{SITE.calle}</span>
          </div>
        </div>
      </section>

      {/* 2. CINTA DE CONFIANZA */}
      <section className="bg-amber-950/10 border-y border-amber-900/10 py-5 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="space-y-0.5">
            <p className="text-2xl md:text-3xl font-serif font-bold text-amber-900">50+</p>
            <p className="text-xs text-zinc-600 uppercase tracking-wider">Años de historia</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-2xl md:text-3xl font-serif font-bold text-amber-900">IGP</p>
            <p className="text-xs text-zinc-600 uppercase tracking-wider">Ternera Sierra de Guadarrama</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-2xl md:text-3xl font-serif font-bold text-amber-900">{VALORACION.resenas}+</p>
            <p className="text-xs text-zinc-600 uppercase tracking-wider">Opiniones en Google</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-2xl md:text-3xl font-serif font-bold text-amber-900">8:00</p>
            <p className="text-xs text-zinc-600 uppercase tracking-wider">Abrimos para desayunar</p>
          </div>
        </div>
      </section>

      {/* 2b. MENÚ DEL DÍA (lo sube el restaurante en /subir-menu) */}
      <section id="menu-del-dia" className="py-16 px-4 bg-[#f6f2ea] border-b border-amber-900/10">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-800">De martes a viernes</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold">Menú del día</h2>
          </div>
          <MenuDelDia />
          <p className="text-center">
            <a href="/menu-del-dia" className="inline-flex items-center gap-2 font-bold text-sm tracking-wider uppercase text-amber-900 hover:text-amber-700 transition">
              Más sobre el menú del día <ArrowRight size={16} />
            </a>
          </p>
        </div>
      </section>

      {/* 3. HISTORIA / LA CASA */}
      <section className="py-24 px-4 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-800">Nuestra Casa</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold leading-tight">
              Una historia de fuego, producto y familia desde 1973
            </h2>
            <div className="w-16 h-1 bg-amber-600"></div>
            <p className="text-zinc-600 text-lg leading-relaxed">
              En Restaurante Parra llevamos más de cinco décadas abriendo nuestras puertas a los vecinos de Manzanares y a quienes buscan en la sierra un refugio gastronómico honesto.
            </p>
            <p className="text-zinc-600 text-lg leading-relaxed">
              Sin disfraces ni artificios: chuletones con el punto exacto de maduración, lechazo asado que se deshace, guisos de cuchara cocinados sin prisa y el trato cercano de quien te recibe en su propia casa.
            </p>
            <div className="pt-2">
              <a 
                href="/carta" 
                className="inline-flex items-center gap-2 font-bold text-sm tracking-wider uppercase text-amber-900 hover:text-amber-700 transition"
              >
                Conocer la propuesta gastronómica <ArrowRight size={16} />
              </a>
            </div>
          </div>
          <div className="relative h-[480px] rounded-lg overflow-hidden shadow-2xl">
            <Image
              src="/img/local/comedor.webp"
              alt="Comedor de Restaurante Parra con mesas vestidas y botellero de vinos"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-md p-4 rounded-sm shadow-md border border-gray-100 flex items-center justify-between">
              <div>
                <p className="font-serif font-bold text-zinc-900">Comedor Tradicional</p>
                <p className="text-xs text-zinc-500">Ambiente cálido y acogedor en Manzanares</p>
              </div>
              <span className="text-xs font-semibold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                Climatizado
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3b. RECORRIDO: de la calle a los comedores (lib/galeria.ts) */}
      <section id="el-local" className="pb-24 px-4 max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-800">Conoce la casa</span>
          <h2 className="text-3xl md:text-5xl font-serif font-bold">De la calle a tu mesa</h2>
          <p className="text-zinc-600 max-w-2xl mx-auto">
            Terraza, barra y dos comedores: así es Restaurante Parra por dentro.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {RECORRIDO.map((paso, i) => (
            <li key={paso.src} className="space-y-3">
              <div className="relative aspect-[3/2] lg:aspect-[4/5] rounded-lg overflow-hidden shadow-md">
                <Image
                  src={paso.src}
                  alt={paso.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 w-8 h-8 rounded-full bg-amber-500 text-zinc-950 font-bold text-sm flex items-center justify-center shadow">
                  {i + 1}
                </span>
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg">{paso.titulo}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{paso.texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="space-y-8">
          <div className="text-center space-y-3">
            <h3 className="text-3xl md:text-4xl font-serif font-bold">Dos comedores</h3>
            <p className="text-zinc-600 max-w-2xl mx-auto">
              Muchos clientes no lo saben: además de la barra y la terraza, tenemos dos comedores para comer con calma.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {COMEDORES.map((c) => (
              <figure key={c.src} className="space-y-3">
                <div className="relative aspect-[3/2] rounded-lg overflow-hidden shadow-xl">
                  <Image
                    src={c.src}
                    alt={c.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <figcaption>
                  <p className="font-serif font-bold text-xl">{c.nombre}</p>
                  <p className="text-sm text-zinc-600">{c.texto}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="text-center">
            <a href="/grupos" className="inline-flex items-center gap-2 font-bold text-sm tracking-wider uppercase text-amber-900 hover:text-amber-700 transition">
              Comidas de grupo y celebraciones <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* 4. ESPECIALIDADES CLAVE */}
      <section className="bg-zinc-900 py-24 px-4 text-white">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">Gastronomía Serrana</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold">Nuestras Especialidades</h2>
            <p className="text-zinc-400 text-lg max-w-xl mx-auto">
              Platos que han construido nuestra reputación a lo largo de tres generaciones.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-zinc-800/60 p-8 rounded-sm border border-zinc-700/60 hover:border-amber-500/50 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-14 h-14 bg-amber-500/10 text-amber-400 rounded-sm flex items-center justify-center">
                  <Beef size={28} />
                </div>
                <h3 className="text-2xl font-serif font-bold group-hover:text-amber-300 transition">Carnes de Guadarrama</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Chuletón de vaca madurada, solomillo y entrecot IGP Sierra de Guadarrama y paletilla de lechazo asada al estilo tradicional.
                </p>
              </div>
              <div className="pt-6 border-t border-zinc-700/60 mt-6 flex justify-between items-center text-xs text-zinc-400">
                <span>Corte y brasa diaria</span>
                <span className="font-semibold text-amber-400">Especialidad</span>
              </div>
            </div>

            <div className="bg-zinc-800/60 p-8 rounded-sm border border-zinc-700/60 hover:border-amber-500/50 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-14 h-14 bg-amber-500/10 text-amber-400 rounded-sm flex items-center justify-center">
                  <Flame size={28} />
                </div>
                <h3 className="text-2xl font-serif font-bold group-hover:text-amber-300 transition">Arroces Especiales</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Arroz caldoso con bogavante, paella de mariscos o paella mixta. Elaborados en su punto exclusivamente por encargo.
                </p>
              </div>
              <div className="pt-6 border-t border-zinc-700/60 mt-6 flex justify-between items-center text-xs text-zinc-400">
                <span>Mínimo 2 personas</span>
                <span className="font-semibold text-amber-400">Por encargo</span>
              </div>
            </div>

            <div className="bg-zinc-800/60 p-8 rounded-sm border border-zinc-700/60 hover:border-amber-500/50 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-14 h-14 bg-amber-500/10 text-amber-400 rounded-sm flex items-center justify-center">
                  <UtensilsCrossed size={28} />
                </div>
                <h3 className="text-2xl font-serif font-bold group-hover:text-amber-300 transition">Cocina de Cuchara</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Rabo de toro estofado al vino tinto, alcachofas rellenas de rabo de toro, judiones con matanza y sopa castellana.
                </p>
              </div>
              <div className="pt-6 border-t border-zinc-700/60 mt-6 flex justify-between items-center text-xs text-zinc-400">
                <span>Cocina de siempre</span>
                <span className="font-semibold text-amber-400">Tradición</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ARROCES POR ENCARGO: se encargan por teléfono (el dueño quiere controlarlos directamente) */}
      <section className="py-24 px-4 bg-[#f6f2ea] border-y border-amber-900/10">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-amber-700 text-white px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider">
              <Clock size={14} /> Recomendación de la Casa
            </div>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-zinc-900 leading-tight">
              ¿Vienes por nuestros arroces? Encárgalo con una llamada
            </h2>
            <p className="text-zinc-700 text-lg leading-relaxed">
              Un arroz impecable requiere su tiempo de fondo, sofrito y reposo. Para garantizar que tu mesa disfrute del arroz recién sacado del fuego sin esperas innecesarias en sala, los preparamos <strong>exclusivamente bajo encargo previo</strong>. Llámanos para encargarlo, tanto para comer aquí como para llevar.
            </p>
            <ul className="space-y-3 text-sm text-zinc-700">
              <li className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-amber-700 flex-shrink-0" />
                <span>Arroz caldoso con Bogavante (Mínimo 2 personas)</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-amber-700 flex-shrink-0" />
                <span>Paella de mariscos (mínimo 2 personas)</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-amber-700 flex-shrink-0" />
                <span>Paella mixta (mínimo 2 personas)</span>
              </li>
            </ul>
            <div className="pt-2">
              <a
                href={SITE.telefonoHref}
                className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white px-6 py-3.5 rounded-sm font-bold text-xs uppercase tracking-widest transition"
              >
                <Phone size={14} /> Encargar arroz · {SITE.telefono}
              </a>
            </div>
          </div>
          <div className="relative h-[420px] rounded-lg overflow-hidden shadow-xl border border-amber-900/10">
            <Image
              src="/img/platos/paella.webp"
              alt="Paella mixta recién hecha en la cocina de Restaurante Parra"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 5b. ASADOS POR ENCARGO: se piden al reservar en CoverManager, con 24 h de antelación */}
      <section className="py-20 px-4 bg-zinc-900 text-white">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-amber-500 text-zinc-950 px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider">
            <Flame size={14} /> Asados de la casa
          </div>
          <h2 className="text-4xl md:text-5xl font-serif font-bold leading-tight">
            Paletilla de lechazo asada al estilo tradicional
          </h2>
          <p className="text-zinc-300 text-lg leading-relaxed max-w-2xl mx-auto">
            Asada despacio, como siempre se ha hecho en Castilla. Para tenerla lista a tu llegada,
            encárgala al reservar con <strong className="text-amber-300">{SITE.antelacionAsados} de antelación</strong>:
            indícalo en las observaciones de tu reserva.
          </p>
          <div className="pt-2">
            <ReservationButton
              label="Reservar y encargar paletilla"
              className="inline-block bg-amber-500 hover:bg-amber-400 text-zinc-950 px-8 py-3.5 rounded-sm font-bold text-xs uppercase tracking-widest transition shadow-md"
            />
          </div>
        </div>
      </section>

      {/* 6. MÓDULO TURÍSTICO: PLAN LA PEDRIZA & CASTILLO DE MANZANARES */}
      <section className="py-24 px-4 max-w-6xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-800">Turismo y Escapada</span>
          <h2 className="text-4xl md:text-5xl font-serif font-bold">
            El plan perfecto para tu día en Manzanares
          </h2>
          <p className="text-zinc-600 text-lg max-w-2xl mx-auto">
            Combina la naturaleza del Parque Nacional con el descanso gastronómico que merece tu escapada.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Tarjeta La Pedriza */}
          <div className="bg-white border border-gray-200/80 rounded-lg p-8 shadow-sm hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-800 rounded-sm flex items-center justify-center">
              <Mountain size={26} />
            </div>
            <h3 className="text-2xl font-serif font-bold text-zinc-900">Ruta por La Pedriza</h3>
            <p className="text-zinc-600 text-sm leading-relaxed">
              Tras una mañana recorriendo las sendas graníticas de La Pedriza y respirando aire puro de la Sierra de Guadarrama, recupera fuerzas con nuestros judiones calientes y un chuletón a la brasa.
            </p>
            <p className="text-xs font-semibold text-emerald-900 bg-emerald-50 inline-block px-3 py-1 rounded-full">
              A 8 minutos del acceso a La Pedriza
            </p>
          </div>

          {/* Tarjeta Castillo */}
          <div className="bg-white border border-gray-200/80 rounded-lg p-8 shadow-sm hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-800 rounded-sm flex items-center justify-center">
              <Castle size={26} />
            </div>
            <h3 className="text-2xl font-serif font-bold text-zinc-900">Castillo de los Mendoza</h3>
            <p className="text-zinc-600 text-sm leading-relaxed">
              Visita el castillo medieval mejor conservado de la Comunidad de Madrid y culmina el paseo histórico con una comida castellana tradicional a escasos metros a pie de la fortaleza.
            </p>
            <p className="text-xs font-semibold text-amber-900 bg-amber-50 inline-block px-3 py-1 rounded-full">
              A 5 minutos a pie del Castillo
            </p>
          </div>
        </div>
      </section>

      {/* 7. BLOQUE RESERVA FINAL / CONVERSIÓN DIRECTA */}
      <section id="reserva" className="bg-zinc-950 py-24 px-4 text-white text-center">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="w-16 h-16 bg-amber-500/10 text-amber-400 mx-auto rounded-full flex items-center justify-center">
            <CalendarCheck size={32} />
          </div>

          <div className="space-y-3">
            <h2 className="text-4xl md:text-5xl font-serif font-bold">
              Reserva tu mesa en Parra
            </h2>
            <p className="text-zinc-400 text-lg max-w-xl mx-auto">
              Asegura tu sitio con confirmación inmediata para comidas, cenas o celebraciones familiares en Manzanares el Real.
            </p>
          </div>

          <div className="bg-zinc-900 p-8 rounded-lg border border-zinc-800 space-y-6 max-w-lg mx-auto">
            <div className="space-y-1 text-left">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-400">Motor de Reservas Oficial</p>
              <p className="text-sm text-zinc-300">Gestión directa de disponibilidad en sala.</p>
            </div>

            <ReservationButton />

            <div className="text-xs text-zinc-500 space-y-1">
              <p>¿Sois un grupo grande? Llámanos al <a href={SITE.telefonoHref} className="underline">{SITE.telefono}</a></p>
              <p>Recomendamos reservar con antelación para fines de semana.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
