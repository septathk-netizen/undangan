import type { Metadata } from "next";
import { Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({ variable: "--nf-serif", subsets: ["latin"], weight: ["400", "600", "700"], style: ["normal", "italic"] });
const script = Pinyon_Script({ variable: "--nf-script", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Undangan Pernikahan",
  description: "Undangan pernikahan digital",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${serif.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
