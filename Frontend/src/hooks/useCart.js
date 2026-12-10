import { useCallback, useEffect, useMemo, useState } from "react";

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("carrito") || "[]");
    return Array.isArray(saved)
      ? saved.filter(
          (item) =>
            Number.isInteger(item.platoId) &&
            Number.isInteger(item.cantidad) &&
            item.cantidad > 0
        )
      : [];
  } catch {
    return [];
  }
}

export default function useCart() {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem("carrito", JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((platoId, cantidad = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.platoId === platoId);
      if (existing) {
        return current.map((item) =>
          item.platoId === platoId
            ? { ...item, cantidad: Math.min(item.cantidad + cantidad, 99) }
            : item
        );
      }
      return [...current, { platoId, cantidad: Math.min(cantidad, 99) }];
    });
  }, []);

  const updateQuantity = useCallback((platoId, cantidad) => {
    setItems((current) =>
      current.map((item) =>
        item.platoId === platoId
          ? { ...item, cantidad: Math.min(Math.max(cantidad, 1), 99) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((platoId) => {
    setItems((current) => current.filter((item) => item.platoId !== platoId));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const count = useMemo(
    () => items.reduce((total, item) => total + item.cantidad, 0),
    [items]
  );

  return {
    items,
    count,
    addItem,
    updateQuantity,
    removeItem,
    clear,
  };
}
