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
  leer(clave: string): Promise<unknown | null>
  guardar(clave: string, valor: unknown): Promise<void>
  borrar(clave: string): Promise<void>
}

const enNetlify = () => Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.NETLIFY_DEV)

async function almacen(): Promise<Almacen> {
  if (enNetlify()) {
    const { getStore } = await import('@netlify/blobs')
    const store = getStore({ name: 'menus-del-dia', consistency: 'strong' })
    return {
      leer: (k) => store.get(k, { type: 'json' }),
      guardar: async (k, v) => {
        await store.setJSON(k, v)
      },
      borrar: (k) => store.delete(k),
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
  const a = await almacen()
  const fallos = Number(((await a.leer(claveFallos(slug)).catch(() => null)) as number | null) || 0)
  if (fallos >= MAX_FALLOS_HORA) return 'bloqueado'
  const h = (s: string) => createHash('sha256').update(s).digest()
  const ok = typeof pin === 'string' && timingSafeEqual(h(pin.trim()), h(esperado.trim()))
  if (ok) return 'ok'
  await a.guardar(claveFallos(slug), fallos + 1).catch(() => {})
  await new Promise((r) => setTimeout(r, 1200))
  return 'mal'
}

export const mensajePin: Record<Exclude<ResultadoPin, 'ok'>, { status: number; error: string }> = {
  mal: { status: 401, error: 'PIN incorrecto.' },
  bloqueado: { status: 429, error: 'Demasiados intentos. Espera una hora o avisa a Rubén.' },
  'sin-configurar': { status: 503, error: 'Falta configurar el PIN en Netlify (MENU_PIN_PARRA).' },
}
