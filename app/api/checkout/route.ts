import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { PRODUCTS } from "@/lib/products";

const ACCESS_TOKEN =
  process.env.MP_ACCESS_TOKEN ??
  "APP_USR-3569702003495500-060517-4639f2f954201dae8d7e450f11db4a95-3451278642";

// Integrator ID exacto del reto de certificación (se inyecta por env var).
const INTEGRATOR_ID = process.env.MP_INTEGRATOR_ID ?? "dev_3e409f8f614311f197f886b7d357c539";

// URL pública fija del sitio: la notification_url DEBE ser estable y pública.
const PUBLIC_BASE = process.env.PUBLIC_BASE_URL ?? "https://mp-cert-checkout-pro.vercel.app";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { items } = (await req.json()) as { items: { id: string; quantity: number }[] };
    if (!items?.length) {
      return NextResponse.json({ error: "Carrito vacío" }, { status: 400 });
    }

    const prefItems = items.map(({ id, quantity }) => {
      const p = PRODUCTS.find(p => p.id === id);
      if (!p || quantity < 1) throw new Error(`Producto inválido: ${id}`);
      return {
        id: p.id,
        title: p.title,
        description: p.description,
        quantity,
        unit_price: p.price,
        currency_id: "MXN",
        picture_url: p.image,
      };
    });

    const client = new MercadoPagoConfig({
      accessToken: ACCESS_TOKEN,
      options: INTEGRATOR_ID ? { integratorId: INTEGRATOR_ID } : {},
    });

    const preference = await new Preference(client).create({
      body: {
        items: prefItems,
        back_urls: {
          success: `${PUBLIC_BASE}/checkout/success`,
          failure: `${PUBLIC_BASE}/checkout/failure`,
          pending: `${PUBLIC_BASE}/checkout/pending`,
        },
        auto_return: "approved",
        notification_url: `${PUBLIC_BASE}/api/webhooks/mercadopago`,
        statement_descriptor: "VFORGE STORE",
        external_reference: `vforge-${Date.now()}`,
        // Integrator ID también en metadata para que quede registrado en la preference.
        metadata: INTEGRATOR_ID ? { integrator_id: INTEGRATOR_ID } : {},
      },
      requestOptions: INTEGRATOR_ID ? { integratorId: INTEGRATOR_ID } : undefined,
    });

    return NextResponse.json({
      id: preference.id,
      init_point: preference.init_point,
      sandbox_init_point: preference.sandbox_init_point,
      integrator_id: INTEGRATOR_ID || null,
      notification_url: `${PUBLIC_BASE}/api/webhooks/mercadopago`,
    });
  } catch (e: any) {
    console.error("[checkout] error", e);
    return NextResponse.json({ error: e.message ?? "Error creando preferencia" }, { status: 500 });
  }
}
