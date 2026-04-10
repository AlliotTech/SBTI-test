'use client';

import { useState, useEffect } from 'react';
import { types } from '@/data/types';

export interface CrossEntry {
  title: string;
  desc: string;
  compatibility: number;
}

interface Props {
  mapping: Record<string, Record<string, CrossEntry>>;
  defaultSbti?: string;
}

const MBTI_GRID = [
  ['INTJ', 'INTP', 'ENTJ', 'ENTP'],
  ['INFJ', 'INFP', 'ENFJ', 'ENFP'],
  ['ISTJ', 'ISFJ', 'ESTJ', 'ESFJ'],
  ['ISTP', 'ISFP', 'ESTP', 'ESFP'],
];
const MBTI_FLAT = MBTI_GRID.flat();

export default function CrossLookup({ mapping, defaultSbti }: Props) {
  const sbtiCodes = Object.keys(mapping);
  const [sbti, setSbti] = useState<string>(defaultSbti ?? '');
  const [mbti, setMbti] = useState<string>('');

  // URL sync (standalone page only)
  useEffect(() => {
    if (defaultSbti) return;
    const params = new URLSearchParams(window.location.search);
    const s = params.get('sbti');
    const m = params.get('mbti');
    if (s && sbtiCodes.includes(s)) setSbti(s);
    if (m && MBTI_FLAT.includes(m)) setMbti(m);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pushUrl(s: string, m: string) {
    if (defaultSbti) return;
    const params = new URLSearchParams();
    if (s) params.set('sbti', s);
    if (m) params.set('mbti', m);
    const qs = params.toString();
    history.replaceState(null, '', qs ? `/cross/?${qs}` : '/cross/');
  }

  function pickSbti(code: string) {
    const next = code === sbti ? '' : code;
    setSbti(next);
    pushUrl(next, mbti);
  }

  function pickMbti(code: string) {
    const next = code === mbti ? '' : code;
    setMbti(next);
    pushUrl(sbti, next);
  }

  const activeSbti = defaultSbti || sbti;
  const entry = activeSbti && mbti ? mapping[activeSbti]?.[mbti] : null;

  return (
    <div className="cross-lookup">
      {/* SBTI selector — hidden when pre-filled from result page */}
      {!defaultSbti && (
        <div className="cross-section">
          <div className="cross-label">你的 SBTI 类型</div>
          <div className="cross-sbti-grid">
            {sbtiCodes.map((code) => (
              <button
                key={code}
                className={`cross-sbti-btn${sbti === code ? ' selected' : ''}`}
                onClick={() => pickSbti(code)}
              >
                <span className="cross-sbti-code">{code}</span>
                <span className="cross-sbti-cn">{types[code]?.cn ?? ''}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MBTI selector */}
      <div className="cross-section">
        <div className="cross-label">
          {defaultSbti ? '选 TA 的 MBTI，看你们的交叉解读' : '对方的 MBTI 类型'}
        </div>
        <div className="cross-mbti-grid">
          {MBTI_GRID.map((row, ri) => (
            <div key={ri} className="cross-mbti-row">
              {row.map((m) => (
                <button
                  key={m}
                  className={`cross-mbti-btn${mbti === m ? ' selected' : ''}`}
                  onClick={() => pickMbti(m)}
                >
                  {m}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Result */}
      {entry ? (
        <div className="cross-result">
          <div className="cross-result-top">
            <span className="cross-result-combo">{activeSbti} × {mbti}</span>
            <span className="cross-result-stars">
              {'★'.repeat(entry.compatibility)}{'☆'.repeat(5 - entry.compatibility)}
            </span>
          </div>
          <div className="cross-result-title">{entry.title}</div>
          <p className="cross-result-desc">{entry.desc}</p>
        </div>
      ) : (
        <div className="cross-placeholder">
          {!activeSbti
            ? '先选你的 SBTI 类型，再选对方 MBTI'
            : !mbti
            ? '选一个 MBTI 类型，立即查看交叉解读 →'
            : null}
        </div>
      )}
    </div>
  );
}
