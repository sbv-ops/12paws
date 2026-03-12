import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "12paws",
  description: "Your health and your dogs — one dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
