import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kreator Agentów AI",
  description: "Wizualny kreator agentów AI z wykorzystaniem modeli Claude",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
