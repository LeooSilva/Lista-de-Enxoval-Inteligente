import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Leonardo & Jennifer | Lista da Casa",
  description: "Lista inteligente de presentes para a casa nova de Leonardo e Jennifer.",
};

export const viewport: Viewport = {
  themeColor: "#F2F2F2",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
