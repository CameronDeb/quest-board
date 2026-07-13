import type { Metadata } from "next";
import { Alegreya, Alegreya_Sans_SC } from "next/font/google";
import "./globals.css";

const alegreya = Alegreya({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-alegreya",
});

const alegreyaSC = Alegreya_Sans_SC({
  weight: ["500", "700"],
  subsets: ["latin"],
  variable: "--font-alegreya-sc",
});

export const metadata: Metadata = {
  title: "Guildwork — A quest board for local trades",
  description:
    "Post a quest, a verified Tucson business claims it, and payment is held in escrow until both sides approve.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${alegreya.variable} ${alegreyaSC.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
