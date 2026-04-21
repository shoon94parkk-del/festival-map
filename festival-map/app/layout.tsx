import type { Metadata } from "next";
import { IBM_Plex_Mono, Noto_Sans_KR } from "next/font/google";

import { QueryProvider } from "@/components/providers/query-provider";

import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://festival-map-korea.local"),
  title: {
    default: "Festival Map Korea",
    template: "%s | Festival Map Korea",
  },
  description: "한국의 축제를 지도 기반으로 탐색하는 로컬 MVP 서비스",
  openGraph: {
    title: "Festival Map Korea",
    description: "지도로 보고, 필터로 좁히고, 목록과 상세 페이지까지 이어지는 한국 축제 탐색 서비스",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${ibmPlexMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
