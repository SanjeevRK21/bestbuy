import { useState, useEffect } from 'react'

const KEY = 'best-shopping-wishlist'

export function useWishlist() {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])

  const addItem = (item) => {
    setItems((prev) => {
      if (prev.some((i) => i.link === item.link && i.source === item.source)) return prev
      return [{ ...item, savedAt: new Date().toISOString() }, ...prev]
    })
  }

  const removeItem = (item) => {
    setItems((prev) => prev.filter((i) => !(i.link === item.link && i.source === item.source)))
  }

  const isInWishlist = (item) =>
    items.some((i) => i.link === item.link && i.source === item.source)

  return { items, addItem, removeItem, isInWishlist }
}
