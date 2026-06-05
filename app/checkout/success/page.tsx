import Link from "next/link";

export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const fields: [string, string | undefined][] = [
    ["payment_id", searchParams.payment_id ?? searchParams.collection_id],
    ["status", searchParams.status ?? searchParams.collection_status],
    ["preference_id", searchParams.preference_id],
    ["merchant_order_id", searchParams.merchant_order_id],
    ["payment_type", searchParams.payment_type],
    ["external_reference", searchParams.external_reference],
  ];
  return (
    <main className="main">
      <div className="status-card">
        <div className="status-icon">✅</div>
        <h1>¡Pago aprobado!</h1>
        <p>Tu pago de prueba fue procesado correctamente en el sandbox de Mercado Pago.</p>
        <div className="kv">
          {fields.map(([k, v]) => v ? <div key={k}><span>{k}</span><b>{v}</b></div> : null)}
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/" className="btn btn-primary" style={{ textDecoration: "none" }}>Volver a la tienda</Link>
        </p>
      </div>
    </main>
  );
}
