import { create } from 'zustand'

function computeTotal(items) {
  return items.reduce((sum, item) => sum + item.line_total, 0)
}

const useCartStore = create((set, get) => ({
  items: [],
  total: 0,

  addItem: (product, qty) => {
    const items = get().items
    const existing = items.find((i) => i.product_id === product.id)

    let updated
    if (existing) {
      updated = items.map((i) =>
        i.product_id === product.id
          ? {
              ...i,
              quantity: i.quantity + qty,
              line_total: (i.quantity + qty) * i.unit_price,
            }
          : i
      )
    } else {
      updated = [
        ...items,
        {
          product_id: product.id,
          product_name: product.name,
          unit_price: product.selling_price,
          cost_price: product.cost_price,
          quantity: qty,
          line_total: qty * product.selling_price,
          stock_quantity: product.stock_quantity,
        },
      ]
    }

    set({ items: updated, total: computeTotal(updated) })
  },

  updateQuantity: (productId, qty) => {
    const updated = get().items.map((i) =>
      i.product_id === productId
        ? { ...i, quantity: qty, line_total: qty * i.unit_price }
        : i
    )
    set({ items: updated, total: computeTotal(updated) })
  },

  removeItem: (productId) => {
    const updated = get().items.filter((i) => i.product_id !== productId)
    set({ items: updated, total: computeTotal(updated) })
  },

  clearCart: () => set({ items: [], total: 0 }),
}))

export default useCartStore
