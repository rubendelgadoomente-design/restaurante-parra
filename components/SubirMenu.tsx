'use client'

import { useEffect, useRef, useState } from 'react'
import { Upload, PencilLine, CheckCircle2, AlertTriangle, Loader2, Trash2, ArrowLeft } from 'lucide-react'
import MenuTarjeta from '@/components/MenuTarjeta'
import { fechaHoyMadrid, fechaLarga, type BorradorMenu, type MenuDia, type Restaurante } from '@/lib/menu-del-dia'

type Paso = 'pin' | 'subir' | 'revisar' | 'hecho'

const CLAVE_PIN = (slug: string) => `menu-pin-${slug}`

// Las fotos del móvil se reducen antes de enviarlas (más rápido y sin pasar del límite de tamaño).
async function reducirImagen(archivo: File): Promise<File> {
  if (!archivo.type.startsWith('image/') || archivo.size < 1_500_000) return archivo
  try {
    const bitmap = await createImageBitmap(archivo)
    const escala = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * escala)
    canvas.height = Math.round(bitmap.height * escala)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.85))
    return blob ? new File([blob], 'menu.jpg', { type: 'image/jpeg' }) : archivo
  } catch {
    return archivo
  }
}

const vacio = (r: Restaurante, fecha: string): BorradorMenu => ({
  fecha,
  precio: r.precioHabitual,
  primeros: [],
  segundos: [],
  postres: [],
  incluye: r.incluyeHabitual,
  notas: [r.notaHabitual],
})

// Lee la respuesta del servidor y, si falla, devuelve el error real (también si no es JSON).
async function leerRespuesta(res: Response) {
  const texto = await res.text()
  let d: { error?: string; [k: string]: unknown } = {}
  try {
    d = JSON.parse(texto)
  } catch {}
  if (!res.ok) {
    const detalle =
      d.error ||
      (res.status === 502 || res.status === 504
        ? 'El servidor ha tardado demasiado en responder.'
        : texto.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200) || res.statusText)
    throw new Error(`${detalle} (error ${res.status})`)
  }
  return d as any // eslint-disable-line @typescript-eslint/no-explicit-any
}

const aLineas = (l: string[]) => l.join('\n')
const deLineas = (t: string) => t.split('\n').map((s) => s.trim()).filter(Boolean)

export default function SubirMenu({ restaurante }: { restaurante: Restaurante }) {
  const slug = restaurante.slug
  const [paso, setPaso] = useState<Paso>('pin')
  const [pin, setPin] = useState('')
  const [recordar, setRecordar] = useState(true)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hoy, setHoy] = useState(fechaHoyMadrid())
  const [menuHoy, setMenuHoy] = useState<MenuDia | null>(null)
  const [fotos, setFotos] = useState(false)
  const [errorAlmacen, setErrorAlmacen] = useState<string | null>(null)
  const [borrador, setBorrador] = useState<BorradorMenu | null>(null)
  const [avisos, setAvisos] = useState<string[]>([])
  const [origen, setOrigen] = useState<'texto' | 'ia' | 'mano'>('texto')
  const [publicado, setPublicado] = useState<MenuDia | null>(null)
  const inputArchivo = useRef<HTMLInputElement>(null)

  // Textos editables (una línea por plato)
  const [txt, setTxt] = useState({ primeros: '', segundos: '', postres: '', notas: '' })

  async function entrar(p: string, silencioso = false) {
    setCargando(true)
    setError(null)
    try {
      const res = await fetch('/api/menu/acceso', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pin: p, slug }),
      })
      const d = await leerRespuesta(res)
      setPin(p)
      setHoy(d.hoy)
      setMenuHoy(d.menuHoy)
      setFotos(Boolean(d.fotos))
      setErrorAlmacen((d.errorAlmacen as string) || null)
      try {
        if (recordar) localStorage.setItem(CLAVE_PIN(slug), p)
        else localStorage.removeItem(CLAVE_PIN(slug))
      } catch {}
      setPaso('subir')
    } catch (e) {
      if (!silencioso) setError(e instanceof Error ? e.message : 'Error')
      try {
        localStorage.removeItem(CLAVE_PIN(slug))
      } catch {}
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let guardado: string | null = null
    try {
      guardado = localStorage.getItem(CLAVE_PIN(slug))
    } catch {}
    if (guardado) entrar(guardado, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function abrirRevision(b: BorradorMenu, av: string[], o: 'texto' | 'ia' | 'mano') {
    setBorrador(b)
    setAvisos(av)
    setOrigen(o)
    setTxt({
      primeros: aLineas(b.primeros),
      segundos: aLineas(b.segundos),
      postres: aLineas(b.postres),
      notas: aLineas(b.notas),
    })
    setPaso('revisar')
  }

  async function subirArchivo(archivo: File) {
    setCargando(true)
    setError(null)
    try {
      const form = new FormData()
      form.set('pin', pin)
      form.set('slug', slug)
      form.set('archivo', await reducirImagen(archivo))
      const res = await fetch('/api/menu/extraer', { method: 'POST', body: form })
      const d = await leerRespuesta(res)
      const { avisos: av, origen: o, ...b } = d.borrador
      if (!b.fecha) b.fecha = hoy
      abrirRevision(b, av || [], o)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally {
      setCargando(false)
      if (inputArchivo.current) inputArchivo.current.value = ''
    }
  }

  // El borrador que se ve en la vista previa y que se publica
  const actual: BorradorMenu | null = borrador && {
    ...borrador,
    primeros: deLineas(txt.primeros),
    segundos: deLineas(txt.segundos),
    postres: deLineas(txt.postres),
    notas: deLineas(txt.notas),
  }

  async function publicar() {
    if (!actual) return
    setCargando(true)
    setError(null)
    try {
      const res = await fetch('/api/menu/publicar', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pin, slug, menu: actual }),
      })
      const d = await leerRespuesta(res)
      setPublicado(d.menu)
      if (d.menu.fecha === hoy) setMenuHoy(d.menu)
      setPaso('hecho')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally {
      setCargando(false)
    }
  }

  async function quitar(fecha: string) {
    if (!window.confirm('¿Quitar este menú de la web?')) return
    setCargando(true)
    setError(null)
    try {
      const res = await fetch('/api/menu/publicar', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pin, slug, fecha }),
      })
      await leerRespuesta(res)
      if (fecha === hoy) setMenuHoy(null)
      setPublicado(null)
      setPaso('subir')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally {
      setCargando(false)
    }
  }

  const boton = 'w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-md font-bold text-sm uppercase tracking-wider transition disabled:opacity-50'
  const campo = 'w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-amber-500'
  const etiqueta = 'block text-sm font-semibold text-zinc-700 mb-1'

  const avisosFecha =
    actual && actual.fecha !== hoy
      ? [`Ojo: este menú es del ${fechaLarga(actual.fecha)}, no de hoy. Solo saldrá en la web ese día.`]
      : []

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-800">{restaurante.nombre}</p>
        <h1 className="text-3xl font-serif font-bold">Subir el menú del día</h1>
      </header>

      {error && (
        <div className="flex gap-2 rounded-md bg-red-50 border border-red-200 p-3 text-red-800 text-sm">
          <AlertTriangle size={18} className="flex-shrink-0" /> {error}
        </div>
      )}

      {paso === 'pin' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            entrar(pin)
          }}
        >
          <label className="block">
            <span className={etiqueta}>PIN</span>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              className={campo}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              autoFocus
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
            Recordar en este dispositivo
          </label>
          <button disabled={cargando || !pin} className={`${boton} bg-zinc-900 text-white hover:bg-zinc-800`}>
            {cargando ? <Loader2 className="animate-spin" size={18} /> : null} Entrar
          </button>
        </form>
      )}

      {paso === 'subir' && (
        <div className="space-y-6">
          {errorAlmacen && (
            <div className="flex gap-2 rounded-md bg-red-50 border border-red-200 p-3 text-red-800 text-sm">
              <AlertTriangle size={18} className="flex-shrink-0" />
              <span>
                Ahora mismo no se pueden guardar menús: {errorAlmacen} Avisa a Rubén con una captura de este mensaje.
              </span>
            </div>
          )}
          <div className="rounded-md bg-white border border-zinc-200 p-4 text-sm">
            {menuHoy ? (
              <div className="flex items-start justify-between gap-3">
                <p className="text-emerald-800">
                  <CheckCircle2 size={16} className="inline mr-1" />
                  El menú de hoy ({fechaLarga(hoy)}) ya está en la web. Si subes otro, lo sustituye.
                </p>
                <button onClick={() => quitar(hoy)} className="text-red-700 hover:text-red-900 flex-shrink-0" title="Quitar">
                  <Trash2 size={18} />
                </button>
              </div>
            ) : (
              <p className="text-zinc-700">Hoy es {fechaLarga(hoy)}. Todavía no hay menú publicado.</p>
            )}
          </div>

          <input
            ref={inputArchivo}
            type="file"
            accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && subirArchivo(e.target.files[0])}
          />
          <button
            disabled={cargando}
            onClick={() => inputArchivo.current?.click()}
            className={`${boton} bg-amber-500 text-zinc-950 hover:bg-amber-400 py-6`}
          >
            {cargando ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
            {cargando ? 'Leyendo el menú…' : fotos ? 'Subir Word, PDF o foto' : 'Subir Word o PDF'}
          </button>
          <button
            disabled={cargando}
            onClick={() => abrirRevision(vacio(restaurante, hoy), [], 'mano')}
            className={`${boton} border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900`}
          >
            <PencilLine size={18} /> Escribirlo a mano
          </button>
          <p className="text-xs text-zinc-500">
            Antes de publicar verás el menú tal como saldrá en la web y podrás corregir cualquier plato.
          </p>
        </div>
      )}

      {paso === 'revisar' && borrador && actual && (
        <div className="space-y-6">
          <button onClick={() => setPaso('subir')} className="inline-flex items-center gap-1 text-sm text-zinc-600 hover:text-zinc-900">
            <ArrowLeft size={16} /> Volver
          </button>

          {[...avisos, ...avisosFecha].length > 0 && (
            <ul className="rounded-md bg-amber-50 border border-amber-200 p-3 text-amber-900 text-sm space-y-1">
              {[...avisos, ...avisosFecha].map((a, i) => (
                <li key={i} className="flex gap-2">
                  <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" /> {a}
                </li>
              ))}
            </ul>
          )}
          {origen === 'texto' && (
            <p className="text-sm text-zinc-600">He leído el archivo. Revisa los platos y corrige lo que haga falta.</p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className={etiqueta}>Fecha</span>
              <input
                type="date"
                className={campo}
                value={borrador.fecha}
                onChange={(e) => setBorrador({ ...borrador, fecha: e.target.value })}
              />
            </label>
            <label>
              <span className={etiqueta}>Precio</span>
              <input
                className={campo}
                value={borrador.precio}
                onChange={(e) => setBorrador({ ...borrador, precio: e.target.value })}
              />
            </label>
          </div>
          {(['primeros', 'segundos', 'postres'] as const).map((k) => (
            <label key={k} className="block">
              <span className={etiqueta}>
                {k === 'primeros' ? 'Primeros' : k === 'segundos' ? 'Segundos' : 'Postres (opcional)'}{' '}
                <span className="font-normal text-zinc-500">· un plato por línea</span>
              </span>
              <textarea
                rows={k === 'postres' ? 2 : 5}
                className={campo}
                value={txt[k]}
                onChange={(e) => setTxt({ ...txt, [k]: e.target.value })}
              />
            </label>
          ))}
          <label className="block">
            <span className={etiqueta}>Incluye</span>
            <input
              className={campo}
              value={borrador.incluye}
              onChange={(e) => setBorrador({ ...borrador, incluye: e.target.value })}
            />
          </label>
          <label className="block">
            <span className={etiqueta}>
              Notas <span className="font-normal text-zinc-500">· una por línea</span>
            </span>
            <textarea rows={3} className={campo} value={txt.notas} onChange={(e) => setTxt({ ...txt, notas: e.target.value })} />
          </label>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Así se verá en la web</p>
            {actual.fecha ? <MenuTarjeta menu={actual} /> : <p className="text-sm text-zinc-500">Elige la fecha.</p>}
          </div>

          <button
            disabled={cargando || !actual.fecha || actual.primeros.length === 0 || actual.segundos.length === 0}
            onClick={publicar}
            className={`${boton} bg-emerald-700 text-white hover:bg-emerald-600 py-5`}
          >
            {cargando ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />} Publicar en la web
          </button>
        </div>
      )}

      {paso === 'hecho' && publicado && (
        <div className="space-y-6 text-center">
          <CheckCircle2 size={48} className="mx-auto text-emerald-700" />
          <p className="text-xl font-serif font-bold">
            Publicado el menú del {fechaLarga(publicado.fecha)}
          </p>
          {publicado.fecha !== hoy && (
            <p className="text-sm text-zinc-600">Saldrá en la web ese día. Hoy se sigue viendo el de hoy (o el aviso de llamar).</p>
          )}
          <a href="/#menu-del-dia" className={`${boton} bg-zinc-900 text-white hover:bg-zinc-800`}>
            Ver la web
          </a>
          <button onClick={() => setPaso('subir')} className={`${boton} border border-zinc-300 bg-white text-zinc-800`}>
            Subir otro
          </button>
          <button onClick={() => quitar(publicado.fecha)} className="text-sm text-red-700 hover:text-red-900 underline">
            Me he equivocado: quitarlo
          </button>
        </div>
      )}
    </div>
  )
}
