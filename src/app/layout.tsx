import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';

const BASE_URL = 'https://sbti.iots.vip';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'SBTI人格测试 — 免费在线人格类型测试',
    template: '%s | SBTI人格测试',
  },
  description: 'SBTI人格测试，通过趣味问答快速发现你的人格类型。免费、无需注册，立即开始测试，了解你是哪种性格！',
  keywords: ['SBTI人格测试', 'SBTI测试', '人格测试', '性格测试', '免费人格测试', '在线人格测试'],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    siteName: 'SBTI人格测试',
  },
  twitter: { card: 'summary_large_image' },
  verification: { other: { 'msvalidate.01': 'A3A5F3914D1C1D4E27F1087E242A0617' } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        {/* Vercel Insights */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };`,
          }}
        />
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
        {/* Google AdSense */}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5453400863646747"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
