import { fechaLarga, type BorradorMenu } from '@/lib/menu-del-dia'

// Tarjeta del menú del día. La usan la web y la vista previa de /subir-menu (se ve igual en los dos sitios).
export default function MenuTarjeta({ menu, oscuro = false }: { menu: BorradorMenu; oscuro?: boolean }) {
  const t = oscuro
    ? { caja: 'bg-zinc-900 border-zinc-700 text-white', sub: 'text-amber-300', texto: 'text-zinc-200', suave: 'text-zinc-400', linea: 'border-zinc-700' }
    : { caja: 'bg-white border-amber-900/15 text-zinc-900', sub: 'text-amber-800', texto: 'text-zinc-800', suave: 'text-zinc-500', linea: 'border-amber-900/10' }
  const bloque = (titulo: string, platos: string[]) =>
    platos.length > 0 && (
      <div className="space-y-2">
        <h4 className={`text-xs font-bold uppercase tracking-widest ${t.sub}`}>{titulo}</h4>
        <ul className={`space-y-1.5 ${t.texto}`}>
          {platos.map((p, i) => (
            <li key={i} className="leading-snug">{p}</li>
          ))}
        </ul>
      </div>
    )
  return (
    <div className={`rounded-lg border shadow-sm p-6 sm:p-8 space-y-6 ${t.caja}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className={`text-xs font-bold uppercase tracking-widest ${t.sub}`}>Menú del día</p>
          <p className="font-serif text-2xl font-bold first-letter:uppercase">{fechaLarga(menu.fecha)}</p>
        </div>
        <p className="font-serif text-3xl font-bold">{menu.precio}</p>
      </div>
      <div className={`grid sm:grid-cols-2 gap-6 border-t pt-6 ${t.linea}`}>
        {bloque('Primeros', menu.primeros)}
        {bloque('Segundos', menu.segundos)}
        {menu.postres.length > 0 && <div className="sm:col-span-2">{bloque('Postres', menu.postres)}</div>}
      </div>
      <div className={`border-t pt-4 space-y-1 text-sm ${t.linea}`}>
        {menu.incluye && (
          <p className={t.texto}>
            <strong>Incluye:</strong> {menu.incluye}
          </p>
        )}
        {menu.notas.map((n, i) => (
          <p key={i} className={t.suave}>{n}</p>
        ))}
      </div>
    </div>
  )
}
