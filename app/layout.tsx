import type { Metadata } from "next";
import { Anton, Jost } from "next/font/google";
import "./globals.css";

const kop = Anton({ subsets: ["latin"], weight: "400", variable: "--font-kop" });
const sans = Jost({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL("https://pommies.nl"),
  title: "Pommies · Snackbar in Maassluis",
  description: "Verse patat, burgers en milkshakes in Koningshoek, Maassluis. Bekijk het menu en bestel online.",
  openGraph: { images: "/hero-poster.jpg", locale: "nl_NL" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nl" className={`${kop.variable} ${sans.variable}`}>
      <body className="bg-[#0f0d08]">{children}</body>
    </html>
  );
}
