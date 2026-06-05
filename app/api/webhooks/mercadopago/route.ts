import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACCESS_TOKEN =
  process.env.MP_ACCESS_TOKEN ??
  "APP_USR-3569702003495500-060517-4639f2f954201dae8d7e450f11db4a95-3451278642";

// Webhook de Mercado Pago — Checkout Pro.
// Responde 200 SIEMPRE y rápido. Sin auth que lo bloquee.
// Maneja topics: payment y merchant_order. Para payment hace GET /v1/payments/{id}.
export async function POST(req: NextRequest) {
  let raw = "";
  try {
    raw = await req.text();
    const url = new URL(req.url);
    const qs = Object.fromEntries(url.searchParams);

    let body: any = {};
    try { body = raw ? JSON.parse(raw) : {}; } catch { /* ignore */ }

    // El topic/type puede venir por query (?topic= / ?type=) o en el body.
    const topic = qs.topic ?? qs.type ?? body.type ?? body.topic ?? "";
    const dataId =
      qs["data.id"] ?? qs.id ?? body?.data?.id ?? body?.resource ?? "";

    console.log("[webhook MP] recibido", {
      ts: new Date().toISOString(),
      topic,
      dataId,
      query: qs,
      bodyPreview: raw.slice(0, 500),
    });

    // Validación opcional de firma (no bloquea: si falla, solo se loggea).
    const secret = process.env.MP_WEBHOOK_SECRET;
    const xSignature = req.headers.get("x-signature") ?? "";
    if (secret && xSignature) {
      try {
        const parts = Object.fromEntries(
          xSignature.split(",").map((kv) => kv.trim().split("=") as [string, string])
        );
        const xRequestId = req.headers.get("x-request-id") ?? "";
        const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`;
        const hmac = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
        if (hmac !== parts.v1) console.warn("[webhook MP] firma no coincide");
      } catch (e) {
        console.warn("[webhook MP] error validando firma", e);
      }
    }

    // Procesamiento por topic. No bloquea la respuesta 200.
    if (topic === "payment" && dataId) {
      const id = String(dataId).split("/").pop();
      try {
        const r = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
          headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
        });
        const payment = await r.json();
        console.log("[webhook MP] payment", {
          status: r.status,
          id: payment.id,
          payment_status: payment.status,
          status_detail: payment.status_detail,
          amount: payment.transaction_amount,
          external_reference: payment.external_reference,
          order: payment.order,
        });
      } catch (e) {
        console.error("[webhook MP] error GET payment", e);
      }
    } else if (topic === "merchant_order" && dataId) {
      const id = String(dataId).split("/").pop();
      try {
        const r = await fetch(`https://api.mercadopago.com/v1/merchant_orders/${id}`, {
          headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
        });
        const order = await r.json();
        console.log("[webhook MP] merchant_order", {
          status: r.status,
          id: order.id,
          order_status: order.order_status,
          payments: (order.payments ?? []).map((p: any) => ({ id: p.id, status: p.status })),
        });
      } catch (e) {
        console.error("[webhook MP] error GET merchant_order", e);
      }
    }
  } catch (e) {
    console.error("[webhook MP] error general", e);
  }

  // Siempre 200, rápido.
  return NextResponse.json({ received: true }, { status: 200 });
}

export async function GET() {
  return NextResponse.json({ ok: true, hint: "MP webhook endpoint" }, { status: 200 });
}
