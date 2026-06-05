import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VForge Store — Demo Checkout Pro",
  description: "E-commerce demo para certificación de Mercado Pago Checkout Pro.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="header">
          <div className="header-inner">
            <div className="logo">⚒️ <span>VForge Store</span></div>
            <div className="badge-test">SANDBOX · TEST</div>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
