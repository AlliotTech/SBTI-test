import type { Metadata } from 'next';
import Link from 'next/link';
import { types, getSlug } from '@/data/types';
import HomeClient from '@/components/HomeClient';

const BASE_URL = 'https://sbti.iots.vip';

export const metadata: Metadata = {
  title: 'SBTI人格测试 — 免费在线人格类型测试',
  description: 'SBTI人格测试，通过30道趣味问答快速发现你的人格类型。免费、无需注册，立即开始测试，了解你是哪种性格！',
  alternates: { canonical: `${BASE_URL}/` },
  openGraph: {
    type: 'website',
    url: `${BASE_URL}/`,
    title: 'SBTI人格测试 — 免费在线人格类型测试',
    description: '通过趣味问答快速发现你的人格类型，了解你是哪种性格。免费、无需注册。',
    images: [{ url: `${BASE_URL}/image/CTRL.webp`, width: 800, height: 800 }],
    locale: 'zh_CN',
    siteName: 'SBTI人格测试',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SBTI人格测试 — 免费在线人格类型测试',
    description: '通过趣味问答快速发现你的人格类型，了解你是哪种性格。免费、无需注册。',
    images: [`${BASE_URL}/image/CTRL.webp`],
  },
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: '什么是SBTI人格测试？',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'SBTI是一套基于多维度心理学模型的趣味人格测试，通过30道题目分析你在自我认知、情感模式、行为倾向和社交风格等维度上的特质，最终匹配27种人格类型之一。',
      },
    },
    {
      '@type': 'Question',
      name: 'SBTI测试需要多少题？',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '测试共约30道题，大约需要5-8分钟完成，无需注册账号，完全免费。',
      },
    },
    {
      '@type': 'Question',
      name: 'SBTI测试是免费的吗？',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '完全免费，无需注册，测试结束后立即显示你的人格类型和详细解读。',
      },
    },
    {
      '@type': 'Question',
      name: 'SBTI有多少种人格类型？',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'SBTI共有27种人格类型，包括CTRL（拿捏者）、BOSS（领导者）、SEXY（尤物）、MONK（僧人）等，每种类型都有详细的性格特质解读。',
      },
    },
  ],
};

const webAppJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'SBTI人格测试',
  description: '通过趣味问答快速发现你的人格类型，了解你是哪种性格。免费、无需注册。',
  url: `${BASE_URL}/`,
  applicationCategory: 'EntertainmentApplication',
  inLanguage: 'zh-CN',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0' },
};

// 精选展示的9种人格类型，其余类型请访问 /types/ 完整列表
const FEATURED_CODES = ['CTRL', 'BOSS', 'SEXY', 'MONK', 'OH-NO', 'Dior-s', 'THAN-K', 'ATM-er', 'GOGO'];

export default function HomePage() {
  const allTypes = Object.values(types);
  const featuredTypes = FEATURED_CODES
    .map((code) => types[code])
    .filter(Boolean);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />

      {/* Interactive test — Client Component */}
      <HomeClient />

      {/* SEO-friendly types navigation — Server rendered, shows featured subset only */}
      <nav className="types-nav" aria-label="精选人格类型">
        <div className="types-nav-header">
          <p className="types-nav-label">热门人格类型</p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Link href="/cross/" className="types-nav-more">SBTI × MBTI 交叉解读</Link>
            <Link href="/types/" className="types-nav-more">全部 {allTypes.length} 种 →</Link>
          </div>
        </div>
        <div className="types-nav-cards">
          {featuredTypes.map((t) => (
            <Link key={t.code} href={`/result/${getSlug(t.code)}/`} className="type-nav-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/image/${t.imgFile}`} alt={t.cn} width={80} height={80} loading="lazy" />
              <span className="type-nav-card-code">{t.code}</span>
              <span className="type-nav-card-cn">{t.cn}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
