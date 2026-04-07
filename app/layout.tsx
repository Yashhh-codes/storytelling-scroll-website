import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sony WH-1000XM6 | Silence, Perfected.",
  description: "Experience the next generation of noise cancelling with the Sony WH-1000XM6. Precision-engineered for a world that never stops.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
