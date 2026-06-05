"use client";

import { useMemo, useState } from "react";
import { PRODUCTS } from "@/lib/products";

type Cart = Record<string, number>;

const fmt = (n: number) =>
  n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });

export default function Home() {
  const [cart, setCart] = useState<Cart>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = (id: string) => setCart(c => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  const sub = (id: string) =>
    setCart(c => {
      const n = (c[id] ?? 0) - 1;
      const next = { ...c };
      if (n <= 0) delete next[id]; else next[id] = n;
      return next;
    });

  const { count, total } = useMemo(() => {
    let count = 0, total = 0;
    for (const [id, qty] of Object.entries(cart)) {
      const p = PRODUCTS.find(p => p.id === id)!;
      count += qty; total += p.price * qty;
    }
    return { count, total };
  }, [cart]);

  const pay = async () => {
    setLoading(true); setError(null);
    try {
      const items = Object.entries(cart).map(([id, quantity]) => ({ id, quantity }));
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok || !data.init_point) throw new Error(data.error ?? "No se pudo crear la preferencia");
      window.location.href = data.init_point;
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <main className="main">
      <section className="hero">
        <h1>Equipo oficial VForge.<br />Hecho para construir.</h1>
        <p>Tienda demo para certificación de Mercado Pago Checkout Pro (modo sandbox).</p>
      </section>

      <section className="grid">
        {PRODUCTS.map(p => (
          <article key={p.id} className="card">
            <div className="card-img" style={{ background: p.gradient }} aria-hidden>
              {p.emoji}
            </div>
            <div className="card-body">
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="price">{fmt(p.price)}</span>
                {cart[p.id] ? (
                  <span className="qty">
                    <button onClick={() => sub(p.id)} aria-label="Quitar">−</button>
                    {cart[p.id]}
                    <button onClick={() => add(p.id)} aria-label="Agregar">+</button>
                  </span>
                ) : (
                  <button className="btn btn-primary" onClick={() => add(p.id)}>Agregar</button>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      {count > 0 && (
        <div className="cartbar">
          <div className="cartbar-inner">
            <div className="cart-items">
              🛒 {count} artículo{count !== 1 ? "s" : ""} · Total <b style={{ color: "var(--color-text)" }}>{fmt(total)}</b>
              {error && <div className="error-msg">{error}</div>}
            </div>
            <div style={{ minWidth: 260, flex: "0 1 320px" }}>
              <button className="btn btn-mp" onClick={pay} disabled={loading}>
                {loading ? "Creando preferencia…" : "Pagar con Mercado Pago"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
