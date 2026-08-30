import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bravura Militar | Plataforma do Aluno",
  description: "Plataforma inteligente de preparação para concursos militares e de segurança pública.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased bg-[#0B0F17] text-[#F3F4F6]">
        {children}
      </body>
    </html>
  );
}
