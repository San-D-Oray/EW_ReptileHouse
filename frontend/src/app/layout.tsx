import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "EW Reptile House — Captive-Bred Reptile E-Commerce",
  description:
    "Katalog reptil hasil penangkaran, panduan perawatan, Live Arrival Guarantee, dan sertifikat digital dari EW Reptile House."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
