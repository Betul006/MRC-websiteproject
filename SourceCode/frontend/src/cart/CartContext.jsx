import { createContext, useContext, useEffect, useState } from 'react';

/*
 * SEPET: Ürünler sepete eklenince tarayıcıda (localStorage) saklanır, sayfa yenilense de kaybolmaz.
 * Her satır: ürün, seçilen seçenekler, adet ve gösterim için birim fiyat.
 * NOT: Buradaki fiyat SADECE ekranda göstermek için. Ödeme sırasında backend'e fiyat GÖNDERİLMEZ;
 * sadece ürün ID, seçenek ID'leri ve adet gider, toplamı sunucu yeniden hesaplar.
 */
const CartContext = createContext(null);
const STORAGE_KEY = 'mrc-cart';

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStorage);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // tarayıcı depolamaya izin vermiyorsa sepet sadece bu oturumda kalır
    }
  }, [items]);

  // Aynı ürün + aynı seçenekler zaten sepetteyse adedini artırır
  function addItem(item) {
    const key = `${item.productId}:${[...item.optionIds].sort().join(',')}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(20, i.quantity + item.quantity) } : i));
      }
      return [...prev, { ...item, key }];
    });
  }

  function removeItem(key) {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }

  function clear() {
    setItems([]);
  }

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clear, count, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
