import 'server-only'
import { promises as fs } from 'fs'
import path from 'path'
import { timingSafeEqual, createHash } from 'crypto'
import type { MenuDia } from '@/lib/menu-del-dia'

// Dónde se guardan los menús:
// - En Netlify: Netlify Blobs (incluido en el plan gratuito, sin configurar nada).
// - En local (npm run dev): carpeta .menus-locales/ (no se sube a GitHub).
// Clave: "<restaurante>/<AAAA-MM-DD>".

type Almacen = {
  leer(clave: string, ms?: number): Promise<unknown | null>
  guardar(clave: string, valor: unknown): Promise<void>
  borrar(clave: string): Promise<void>
}

const enNetlify = () =>
  Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.NETLIFY_DEV || process.env.SITE_ID)

// Cada operación con el almacén tiene un tope de tiempo: si Netlify Blobs no responde,
// se corta y se muestra el error en vez de dejar la página colgada 30 segundos.
const TOPE_MS = 5000

export class ErrorAlmacen extends Error {}

function conTope<T>(p: Promise<T>, que: string, ms = TOPE_MS): Promise<T> {
  let t: ReturnType<typeof setTimeout>
  const tope = new Promise<never>((_, rechazar) => {
    t = setTimeout(() => rechazar(new ErrorAlmacen(`El almacén de menús (Netlify Blobs) no responde al ${que}.`)), ms)
  })
  return Promise.race([p, tope]).finally(() => clearTimeout(t)) as Promise<T>
}

const textoError = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e))

// fetch sin la caché de Next.js y con límite de tiempo por petición.
const fetchSinCache: typeof fetch = (url, init) =>
  fetch(url, { ...init, cache: 'no-store', signal: init?.signal ?? AbortSignal.timeout(5000) })

async function almacen(): Promise<Almacen> {
  if (enNetlify()) {
    let store: import('@netlify/blobs').Store
    try {
      const { getStore } = await import('@netlify/blobs')
      store = getStore({ name: 'menus-del-dia', fetch: fetchSinCache })
    } catch (e) {
      throw new ErrorAlmacen(`No se puede abrir el almacén de menús (${textoError(e)}).`)
    }
    return {
      leer: (k, ms) => conTope(store.get(k, { type: 'json' }), 'leer', ms),
      guardar: async (k, v) => {
        await conTope(store.setJSON(k, v), 'guardar')
      },
      borrar: (k) => conTope(store.delete(k), 'borrar'),
    }
  }
  const dir = path.join(process.cwd(), '.menus-locales')
  const archivo = (k: string) => path.join(dir, `${k.replace(/[^a-z0-9-]/gi, '_')}.json`)
  return {
    leer: async (k) => {
      try {
        return JSON.parse(await fs.readFile(archivo(k), 'utf8'))
      } catch {
        return null
      }
    },
    guardar: async (k, v) => {
      await fs.mkdir(dir, { recursive: true })
      await fs.writeFile(archivo(k), JSON.stringify(v, null, 2))
    },
    borrar: async (k) => {
      await fs.rm(archivo(k), { force: true })
    },
  }
}

const claveMenu = (slug: string, fecha: string) => `${slug}/${fecha}`

export async function leerMenu(slug: string, fecha: string): Promise<MenuDia | null> {
  try {
    const m = (await (await almacen()).leer(claveMenu(slug, fecha))) as MenuDia | null
    // Nunca devolver un menú de otro día aunque la clave coincidiera por error.
    return m && m.fecha === fecha && m.slug === slug ? m : null
  } catch (e) {
    // En el build (sin acceso a Blobs) o si Blobs falla: la web muestra el aviso de llamar.
    console.error('[menu] no se pudo leer', e instanceof Error ? e.message : e)
    return null
  }
}

// Devuelve null si el almacén funciona, o el texto del error si no.
export async function comprobarAlmacen(): Promise<string | null> {
  try {
    await (await almacen()).leer('comprobacion')
    return null
  } catch (e) {
    console.error('[menu] almacén no disponible', e)
    return e instanceof ErrorAlmacen ? e.message : `Error del almacén de menús: ${textoError(e)}`
  }
}

export const mensajeErrorAlmacen = (e: unknown) =>
  e instanceof ErrorAlmacen ? e.message : `Error del almacén de menús: ${textoError(e)}`

export async function guardarMenu(menu: MenuDia): Promise<void> {
  await (await almacen()).guardar(claveMenu(menu.slug, menu.fecha), menu)
}

export async function borrarMenu(slug: string, fecha: string): Promise<void> {
  await (await almacen()).borrar(claveMenu(slug, fecha))
}

// ---------- PIN por restaurante ----------
// Variable de entorno MENU_PIN_<RESTAURANTE>, por ejemplo MENU_PIN_PARRA.
// Tras 10 PIN fallidos en una hora, se bloquea esa hora.

const MAX_FALLOS_HORA = 10

const claveFallos = (slug: string) => `intentos/${slug}/${new Date().toISOString().slice(0, 13)}`

export type ResultadoPin = 'ok' | 'mal' | 'bloqueado' | 'sin-configurar'

export async function comprobarPin(slug: string, pin: unknown): Promise<ResultadoPin> {
  const esperado = process.env[`MENU_PIN_${slug.toUpperCase()}`]
  if (!esperado) return 'sin-configurar'
  // El contador de intentos fallidos es "lo mejor posible": si el almacén falla, el PIN se comprueba igual.
  const a = await almacen().catch(() => null)
  const fallos = a ? Number(((await a.leer(claveFallos(slug), 2500).catch(() => null)) as number | null) || 0) : 0
  if (fallos >= MAX_FALLOS_HORA) return 'bloqueado'
  const h = (s: string) => createHash('sha256').update(s).digest()
  const ok = typeof pin === 'string' && timingSafeEqual(h(pin.trim()), h(esperado.trim()))
  if (ok) return 'ok'
  if (a) await a.guardar(claveFallos(slug), fallos + 1).catch(() => {})
  await new Promise((r) => setTimeout(r, 1200))
  return 'mal'
}

export const mensajePin: Record<Exclude<ResultadoPin, 'ok'>, { status: number; error: string }> = {
  mal: { status: 401, error: 'PIN incorrecto.' },
  bloqueado: { status: 429, error: 'Demasiados intentos. Espera una hora o avisa a Rubén.' },
  'sin-configurar': { status: 503, error: 'Falta configurar el PIN en Netlify (MENU_PIN_PARRA).' },
}
