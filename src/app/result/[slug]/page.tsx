import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { types, getCodeBySlug, getSlug, getRelatedTypes, typeKeys } from '@/data/types';
import SharedResultPanel from '@/components/SharedResultPanel';
import ShareButton from '@/components/ShareButton';
import CrossLookup from '@/components/CrossLookup';
import type { CrossEntry } from '@/components/CrossLookup';
import mappingRaw from '../../../../mbti_mapping.json';

const BASE_URL = 'https://sbti.iots.vip';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return typeKeys.map((code) => ({ slug: getSlug(code) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const code = getCodeBySlug(slug);
  if (!code) return {};

  const t = types[code];
  const canonical = `${BASE_URL}/result/${slug}/`;
  const shortDesc = t.desc.replace(/\n/g, '').trim().slice(0, 90);
  const metaDesc = `${code}（${t.cn}）人格解析：${shortDesc}…`;
  const ogImage = `${BASE_URL}/image/${t.imgFile}`;
  const title = `SBTI人格测试 — ${code}（${t.cn}）人格解析`;

  return {
    title,
    description: metaDesc,
    robots: { index: true, follow: true },
    alternates: { canonical },
    openGraph: {
      type: 'article',
      url: canonical,
      title,
      description: metaDesc,
      images: [{ url: ogImage, width: 800, height: 800 }],
      locale: 'zh_CN',
      siteName: 'SBTI人格测试',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: metaDesc,
      images: [ogImage],
    },
  };
}

export default async function ResultPage({ params }: Props) {
  const { slug } = await params;
  const code = getCodeBySlug(slug);
  if (!code) notFound();

  const t = types[code];
  const canonical = `${BASE_URL}/result/${slug}/`;
  const ogImage = `${BASE_URL}/image/${t.imgFile}`;
  const fullMapping = mappingRaw as Record<string, Record<string, CrossEntry>>;
  const sbtiSlice = fullMapping[code] ? { [code]: fullMapping[code] } : null;
  const shortDesc = t.desc.replace(/\n/g, '').trim().slice(0, 90);
  const metaDesc = `${code}（${t.cn}）人格解析：${shortDesc}…`;
  const today = new Date().toISOString().slice(0, 10);
  const relatedTypes = getRelatedTypes(code);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `SBTI人格测试 — ${code}（${t.cn}）人格解析`,
    description: metaDesc,
    url: canonical,
    image: ogImage,
    datePublished: today,
    author: { '@type': 'Organization', name: 'SBTI人格测试', url: `${BASE_URL}/` },
    inLanguage: 'zh-CN',
    isPartOf: { '@type': 'WebSite', name: 'SBTI人格测试', url: `${BASE_URL}/` },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首页', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: `${code}（${t.cn}）`, item: canonical },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <div className="result-page">
        <div className="result-page-inner">

          {/* Back link */}
          <div>
            <Link href="/" className="result-back">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              返回首页
            </Link>
          </div>

          {/* Shared result panel — Client Component (URL params) */}
          <SharedResultPanel />

          {/* Type card */}
          <div className="result-card">
            <div className="result-type-kicker">你的人格类型</div>
            <h1 className="result-type-code">{code}</h1>
            <p className="result-type-cn">{t.cn}</p>
            <p className="result-type-intro">{t.intro}</p>
          </div>

          {/* Poster image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/image/${t.imgFile}`}
            alt={`${code}（${t.cn}）人格图`}
            className="result-poster"
            width={800}
            height={800}
            fetchPriority="high"
          />

          {/* Description */}
          <div className="result-card">
            <h2 className="result-desc-title">该人格的详细解读</h2>
            <p className="result-desc-body">{t.desc}</p>
          </div>

          {/* SBTI × MBTI cross lookup */}
          {sbtiSlice && (
            <div className="result-card">
              <div className="result-desc-title">SBTI × MBTI 交叉解读</div>
              <CrossLookup mapping={sbtiSlice} defaultSbti={code} />
            </div>
          )}

          {/* Share */}
          <ShareButton />

          {/* Related types */}
          <div className="result-card" style={{ padding: '20px 24px' }}>
            <div className="result-related-label">查看其他人格类型</div>
            <div className="result-related-links">
              {relatedTypes.map((rt) => (
                <Link
                  key={rt.code}
                  href={`/result/${getSlug(rt.code)}/`}
                  className="type-chip-peek"
                >
                  {rt.code}（{rt.cn}）
                </Link>
              ))}
            </div>
          </div>

          {/* CTA */}
          <Link href="/" className="result-cta">
            我也要测一测 →
          </Link>
        </div>
      </div>
    </>
  );
}
