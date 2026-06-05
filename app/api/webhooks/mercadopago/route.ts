import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

// Webhook de Mercado Pago: registra notificaciones y responde 200.
// Si MP_WEBHOOK_SECRET está configurado, valida la firma x-signature.
export async function POST(req: NextRequest) {
  const body = await req.text();
  const url = new URL(req.url);
  const dataId = url.searchParams.get("data.id") ?? "";
  const xSignature = req.headers.get("x-signature") ?? "";
  const xRequestId = req.headers.get("x-request-id") ?? "";

  const secret = process.env.MP_WEBHOOK_SECRET;
  if (secret && xSignature) {
    const parts = Object.fromEntries(
      xSignature.split(",").map(kv => kv.trim().split("=") as [string, string])
    );
    const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`;
    const hmac = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
    if (hmac !== parts.v1) {
      console.warn("[webhook MP] firma inválida", { dataId, xRequestId });
      return NextResponse.json({ error: "invalid signature" }, { status: 401 });
    }
  }

  console.log("[webhook MP]", {
    ts: new Date().toISOString(),
    query: Object.fromEntries(url.searchParams),
    body: body.slice(0, 2000),
  });

  return NextResponse.json({ received: true });
}

export async function GET() {
  return NextResponse.json({ ok: true, hint: "MP webhook endpoint" });
}
