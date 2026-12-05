import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Mali } from "next/font/google";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import "./globals.css";

const mali = Mali({
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const ibmPlexThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PlotSky — สตูดิโอวางแผนและแต่งนิยายสำหรับนักเขียนไทย",
  description:
    "วางพล็อต เก็บปม ผังความสัมพันธ์ตัวละคร คลังคำนักเขียนภาษาไทย และหน้าเขียนนิยายในที่เดียว สไตล์ลายเส้นการ์ตูนสีฟ้าอ่อนสบายตา",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      data-theme="sky"
      className={`${mali.variable} ${ibmPlexThai.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
