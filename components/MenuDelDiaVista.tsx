'use client'

import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import MenuTarjeta from '@/components/MenuTarjeta'
import { fechaHoyMadrid, diaSemana, type MenuDia, type Restaurante } from '@/lib/menu-del-dia'

// Muestra el menú SOLO si es el de hoy (hora de Madrid). Se vuelve a comprobar en el navegador
// para que una página guardada en caché nunca enseñe el menú de otro día.
export default function MenuDelDiaVista({
  menu,
  hoyServidor,
  restaurante,
  oscuro = false,
}: {
  menu: MenuDia | null
  hoyServidor: string
  restaurante: Restaurante
  oscuro?: boolean
}) {
  const [hoy, setHoy] = useState(hoyServidor)
  useEffect(() => {
    const actualizar = () => setHoy(fechaHoyMadrid())
    actualizar()
    const id = setInterval(actualizar, 60_000)
    return () => clearInterval(id)
  }, [])

  if (menu && menu.fecha === hoy) return <MenuTarjeta menu={menu} oscuro={oscuro} />

  const dia = diaSemana(hoy)
  let titulo: string
  let texto: string
  if (restaurante.diasCerrado.includes(dia)) {
    titulo = 'Hoy cerramos por descanso'
    texto = 'El menú del día es de martes a viernes. ¡Te esperamos mañana!'
  } else if (!restaurante.diasMenu.includes(dia)) {
    titulo = 'Hoy no hay menú del día'
    texto = `El menú del día (${restaurante.precioHabitual}) es de martes a viernes. Hoy tienes toda nuestra carta.`
  } else {
    titulo = 'Aún no hemos subido el menú de hoy'
    texto = 'Llámanos y te contamos qué hay hoy de primero y de segundo.'
  }
  return (
    <div
      className={`rounded-lg border p-6 sm:p-8 space-y-4 text-center ${
        oscuro ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-amber-900/15 text-zinc-900'
      }`}
    >
      <p className={`text-xs font-bold uppercase tracking-widest ${oscuro ? 'text-amber-300' : 'text-amber-800'}`}>
        Menú del día · {restaurante.precioHabitual}
      </p>
      <p className="font-serif text-2xl font-bold">{titulo}</p>
      <p className={oscuro ? 'text-zinc-300' : 'text-zinc-600'}>{texto}</p>
      <a
        href={restaurante.telefonoHref}
        className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 px-6 py-3 rounded-sm font-bold text-xs uppercase tracking-widest transition"
      >
        <Phone size={14} /> Llamar · {restaurante.telefono}
      </a>
    </div>
  )
}
