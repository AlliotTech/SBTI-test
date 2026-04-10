import type { Metadata } from 'next';
import Link from 'next/link';
import CrossLookup from '@/components/CrossLookup';
import type { CrossEntry } from '@/components/CrossLookup';
import mappingRaw from '../../../mbti_mapping.json';

const BASE_URL = 'https://sbti.iots.vip';

export const metadata: Metadata = {
  title: 'SBTI × MBTI 交叉解读 — 看看你们在一起会怎样',
  description: '选择你的 SBTI 人格类型和对方的 MBTI 类型，立即查看专属的交叉解读与契合度评分。',
  alternates: { canonical: `${BASE_URL}/cross/` },
  openGraph: {
    type: 'website',
    url: `${BASE_URL}/cross/`,
    title: 'SBTI × MBTI 交叉解读',
    description: '选择你的 SBTI 和对方的 MBTI，查看两种人格碰撞出什么火花。',
    locale: 'zh_CN',
    siteName: 'SBTI人格测试',
  },
};

const mapping = mappingRaw as Record<string, Record<string, CrossEntry>>;

export default function CrossPage() {
  return (
    <div className="cross-page">
      <div className="cross-page-inner">
        <div>
          <Link href="/" className="result-back">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            返回首页
          </Link>
        </div>

        <div className="cross-page-header">
          <span className="eyebrow">
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden="true">
              <circle cx="4" cy="4" r="4" fill="#6c8d71" />
            </svg>
            双人格交叉解读
          </span>
          <h1 className="cross-page-title">SBTI × MBTI</h1>
          <p className="cross-page-sub">选你的 SBTI 类型和对方的 MBTI，看看你们在一起会碰撞出什么。</p>
        </div>

        <CrossLookup mapping={mapping} />

        <p className="cross-page-footer">
          还不知道自己的 SBTI？<Link href="/" className="cross-footer-link">去测一测 →</Link>
        </p>
      </div>
    </div>
  );
}
