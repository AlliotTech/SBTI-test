import type { Metadata } from 'next';
import Link from 'next/link';
import { types, getSlug } from '@/data/types';

const BASE_URL = 'https://sbti.iots.vip';

export const metadata: Metadata = {
  title: 'SBTI全部人格类型 — 27种人格完整列表',
  description: 'SBTI人格测试全部27种人格类型一览，包括CTRL（拿捏者）、BOSS（领导者）、SEXY（尤物）等，点击查看每种人格的详细解读。',
  alternates: { canonical: `${BASE_URL}/types/` },
  openGraph: {
    type: 'website',
    url: `${BASE_URL}/types/`,
    title: 'SBTI全部人格类型 — 27种人格完整列表',
    description: 'SBTI人格测试全部27种人格类型一览，点击查看每种人格的详细解读。',
    locale: 'zh_CN',
    siteName: 'SBTI人格测试',
  },
};

// Group types by first letter of code for visual variety — just show flat grid
const allTypes = Object.values(types);

const itemListJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'SBTI全部人格类型',
  description: 'SBTI人格测试全部27种人格类型完整列表',
  url: `${BASE_URL}/types/`,
  numberOfItems: allTypes.length,
  itemListElement: allTypes.map((t, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: `${t.code}（${t.cn}）`,
    url: `${BASE_URL}/result/${getSlug(t.code)}/`,
  })),
};

export default function TypesPage() {
  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
    />
    <div className="types-page">
      <div className="types-page-inner">
        {/* Top nav */}
        <div className="types-page-topnav">
          <Link href="/" className="result-back">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            返回首页
          </Link>
        </div>

        {/* Header */}
        <div className="types-page-header">
          <h1 className="types-page-title">全部人格类型</h1>
          <p className="types-page-sub">共 {allTypes.length} 种人格，通过测试看看你是哪一种</p>
        </div>

        {/* Grid */}
        <div className="types-full-grid">
          {allTypes.map((t) => (
            <Link key={t.code} href={`/result/${getSlug(t.code)}/`} className="types-full-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/image/${t.imgFile}`}
                alt={`${t.code}（${t.cn}）`}
                width={240}
                height={240}
                loading="lazy"
              />
              <div className="types-full-card-body">
                <span className="types-full-card-code">{t.code}</span>
                <span className="types-full-card-cn">{t.cn}</span>
                <p className="types-full-card-intro">{t.intro}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="types-page-footer">
          <p>不知道自己是哪种？做完测试就知道了。</p>
          <Link href="/" className="btn-primary btn-lg">立即开始测试 →</Link>
        </div>
      </div>
    </div>
    </>
  );
}
