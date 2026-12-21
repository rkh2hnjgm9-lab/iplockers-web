import { Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const notoSansTC = Noto_Sans_TC({
  variable: "--font-noto-sans-tc",
  weight: ["400", "500", "700"],
  display: "swap",
});

export default function RootHtml({ lang, children }: { lang: "zh-Hant" | "en"; children: React.ReactNode }) {
  return (
    <html lang={lang} className={notoSansTC.variable}>
      <body>{children}</body>
    </html>
  );
}
