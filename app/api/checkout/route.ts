import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { PRODUCTS } from "@/lib/products";

const ACCESS_TOKEN =
  process.env.MP_ACCESS_TOKEN ??
  "APP_USR-3569702003495500-060517-4639f2f954201dae8d7e450f11db4a95-3451278642";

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

    const origin = req.headers.get("origin") ?? `https://${req.headers.get("host")}`;

    const client = new MercadoPagoConfig({ accessToken: ACCESS_TOKEN });
    const preference = await new Preference(client).create({
      body: {
        items: prefItems,
        back_urls: {
          success: `${origin}/checkout/success`,
          failure: `${origin}/checkout/failure`,
          pending: `${origin}/checkout/pending`,
        },
        auto_return: "approved",
        notification_url: `${origin}/api/webhooks/mercadopago`,
        statement_descriptor: "VFORGE STORE",
        external_reference: `vforge-${Date.now()}`,
      },
    });

    return NextResponse.json({
      id: preference.id,
      init_point: preference.init_point,
      sandbox_init_point: preference.sandbox_init_point,
    });
  } catch (e: any) {
    console.error("[checkout] error", e);
    return NextResponse.json({ error: e.message ?? "Error creando preferencia" }, { status: 500 });
  }
}
