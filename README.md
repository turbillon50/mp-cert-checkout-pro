# mp-cert-checkout-pro

E-commerce demo para la **certificación de Mercado Pago Checkout Pro** (sandbox).

- Next.js 14 (App Router) + TypeScript + SDK oficial `mercadopago`
- `POST /api/checkout` crea la preference (items del carrito, back_urls, auto_return)
- `POST /api/webhooks/mercadopago` registra notificaciones (valida firma si `MP_WEBHOOK_SECRET`)
- Páginas de retorno: `/checkout/success|failure|pending` con `payment_id` y estado

## Env vars
- `MP_ACCESS_TOKEN` (TEST) — fallback TEST embebido solo para sandbox
- `NEXT_PUBLIC_MP_PUBLIC_KEY` (TEST)
- `MP_WEBHOOK_SECRET` (opcional)

## Pago de prueba (MX)
Comprador test: TESTUSER4410392670447736312 · Tarjetas APRO: Mastercard 5474 9254 3267 0366 / Visa 4075 5957 1648 3764, CVV 123, vencimiento futuro, nombre **APRO**.
