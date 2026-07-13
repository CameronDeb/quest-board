import type { Metadata } from "next";
import { Pirata_One, Alegreya, Alegreya_Sans_SC } from "next/font/google";
import "./globals.css";

// Pirata One (blackletter) is used ONLY for the logo and the board headline.
const pirata = Pirata_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pirata",
});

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
      className={`${pirata.variable} ${alegreya.variable} ${alegreyaSC.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
