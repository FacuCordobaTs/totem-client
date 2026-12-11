import { create } from "zustand"
import { persist } from "zustand/middleware"

/**
 * Identidad mínima del comprador sin cuenta: nombre y DNI. El backend resuelve (o crea) el
 * `customer` por DNI, así que alcanza para comprar consumos sin login. El drawer global la pide
 * una vez antes de ir al checkout y queda guardada en el teléfono para la próxima compra.
 */
export const BUYER_DNI_REGEX = /^\d{6,9}$/

export function isValidBuyerIdentity(name: string, dni: string): boolean {
  return name.trim().length >= 2 && BUYER_DNI_REGEX.test(dni.trim())
}

/** Compra que sale directo a pagar al confirmar el drawer, sin pasar por el checkout. */
export type IdentityPayment = {
  label: string
  pay: (identity: { name: string; dni: string }) => Promise<void>
}

type BuyerState = {
  name: string
  dni: string
  /** Email del comprador: lo pide el checkout y ahí llegan las entradas. */
  email: string
  setEmail: (email: string) => void
  /** Drawer global (vive en `AppShell`): lo abre la tienda al continuar. */
  sheetOpen: boolean
  /** Ruta a la que ir cuando el drawer se confirma (el checkout del evento). */
  pendingPath: string | null
  /** Si está, el botón del drawer paga en vez de navegar. */
  pendingPayment: IdentityPayment | null
  setIdentity: (identity: { name: string; dni: string }) => void
  requestIdentity: (pendingPath: string) => void
  requestPayment: (payment: IdentityPayment) => void
  closeSheet: () => void
  clearIdentity: () => void
}

export const useBuyerStore = create<BuyerState>()(
  persist(
    (set) => ({
      name: "",
      dni: "",
      email: "",
      sheetOpen: false,
      pendingPath: null,
      pendingPayment: null,
      setIdentity: ({ name, dni }) => set({ name: name.trim(), dni: dni.trim() }),
      setEmail: (email) => set({ email: email.trim() }),
      requestIdentity: (pendingPath) => set({ sheetOpen: true, pendingPath, pendingPayment: null }),
      requestPayment: (pendingPayment) => set({ sheetOpen: true, pendingPath: null, pendingPayment }),
      closeSheet: () => set({ sheetOpen: false, pendingPath: null, pendingPayment: null }),
      clearIdentity: () => set({ name: "", dni: "", email: "" }),
    }),
    {
      name: "crow_buyer",
      // El drawer abierto y la ruta pendiente no se restauran: sólo la identidad ya usada.
      partialize: (state) => ({ name: state.name, dni: state.dni, email: state.email }),
    }
  )
)

export const BUYER_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
