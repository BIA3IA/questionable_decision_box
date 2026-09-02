import type { Metadata } from "next";
import { Cinzel, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The engraved face for epitaphs and tombstones (product-spec O5).
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: "Scatola delle decisioni discutibili",
  description:
    "Un oracolo scortese che prende decisioni, blocca impulsi e seppellisce rimuginii nel Cimitero delle pessime decisioni.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="it"
      className={`${geistMono.variable} ${cinzel.variable} h-full antialiased`}
    >
      {/* Ground colours and the terminal face come from the `body` rule in
          globals.css, so they hold even where these utilities do not reach. */}
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
