'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { questions, specialQuestions, dimensionMeta, dimensionOrder, DIM_EXPLANATIONS, NORMAL_TYPES } from '@/data/questions';
import { types, getSlug } from '@/data/types';
import type { Question } from '@/data/questions';
import type { PersonalityType } from '@/data/types';

type Level = 'L' | 'M' | 'H';
type Screen = 'intro' | 'test' | 'result';

interface ResultData {
  rawScores: Record<string, number>;
  levels: Record<string, Level>;
  finalType: PersonalityType;
  modeKicker: string;
  badge: string;
  sub: string;
  special: boolean;
  bestNormalSimilarity: number;
  bestNormalExact: number;
  bestNormalCode: string;
}

function sumToLevel(score: number): Level {
  if (score <= 3) return 'L';
  if (score === 4) return 'M';
  return 'H';
}
function levelNum(level: Level): number {
  return { L: 1, M: 2, H: 3 }[level];
}
function parsePattern(pattern: string): Level[] {
  return pattern.replace(/-/g, '').split('') as Level[];
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function HomeClient() {
  const [screen, setScreen] = useState<Screen>('intro');
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [unanswered, setUnanswered] = useState<string[]>([]);
  const [hint, setHint] = useState('全选完才会放行。世界已经够乱了，起码把题做完整。');
  const [result, setResult] = useState<ResultData | null>(null);

  const getVisibleQuestions = useCallback((qs: Question[], ans: Record<string, number>): Question[] => {
    const visible = [...qs];
    const gateIndex = visible.findIndex((q) => q.id === 'drink_gate_q1');
    if (gateIndex !== -1 && ans['drink_gate_q1'] === 3) {
      visible.splice(gateIndex + 1, 0, specialQuestions[1]);
    }
    return visible;
  }, []);

  const visibleQuestions = getVisibleQuestions(shuffledQuestions, answers);
  const answeredCount = visibleQuestions.filter((q) => answers[q.id] !== undefined).length;
  const totalCount = visibleQuestions.length;
  const progressPercent = totalCount ? (answeredCount / totalCount) * 100 : 0;

  function startTest() {
    const shuffled = shuffle(questions);
    const insertIndex = Math.floor(Math.random() * shuffled.length) + 1;
    const withSpecial = [
      ...shuffled.slice(0, insertIndex),
      specialQuestions[0],
      ...shuffled.slice(insertIndex),
    ];
    setShuffledQuestions(withSpecial);
    setAnswers({});
    setUnanswered([]);
    setHint('全选完才会放行。世界已经够乱了，起码把题做完整。');
    setScreen('test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleAnswer(qid: string, value: number) {
    const newAnswers = { ...answers, [qid]: value };
    if (qid === 'drink_gate_q1' && value !== 3) {
      delete newAnswers['drink_gate_q2'];
    }
    setAnswers(newAnswers);
    setUnanswered((prev) => prev.filter((id) => id !== qid));

    const visible = getVisibleQuestions(shuffledQuestions, newAnswers);
    const done = visible.filter((q) => newAnswers[q.id] !== undefined).length;
    const total = visible.length;
    if (done === total && total > 0) {
      setHint('都做完了。现在可以把你的电子魂魄交给结果页审判。');
    }
  }

  function computeAndShowResult() {
    const visible = getVisibleQuestions(shuffledQuestions, answers);
    const missing = visible.filter((q) => answers[q.id] === undefined).map((q) => q.id);
    if (missing.length > 0) {
      setUnanswered(missing);
      setHint(`还有 ${missing.length} 道题没做完，已帮你标出来了。`);
      const first = document.querySelector(`[data-qid="${missing[0]}"]`);
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Compute raw scores
    const rawScores: Record<string, number> = {};
    dimensionOrder.forEach((dim) => { rawScores[dim] = 0; });
    questions.forEach((q) => {
      if (answers[q.id] !== undefined) rawScores[q.dim] += answers[q.id];
    });

    const levels: Record<string, Level> = {};
    dimensionOrder.forEach((dim) => { levels[dim] = sumToLevel(rawScores[dim]); });

    const userVector = dimensionOrder.map((dim) => levelNum(levels[dim]));
    const ranked = NORMAL_TYPES.map((type) => {
      const vector = parsePattern(type.pattern).map(levelNum);
      let distance = 0, exact = 0;
      for (let i = 0; i < vector.length; i++) {
        const diff = Math.abs(userVector[i] - vector[i]);
        distance += diff;
        if (diff === 0) exact++;
      }
      const similarity = Math.max(0, Math.round((1 - distance / 30) * 100));
      return { ...type, distance, exact, similarity };
    }).sort((a, b) => {
      if (a.distance !== b.distance) return a.distance - b.distance;
      if (b.exact !== a.exact) return b.exact - a.exact;
      return b.similarity - a.similarity;
    });

    const bestNormal = ranked[0];
    const drunkTriggered = answers['drink_gate_q2'] === 2;

    let finalType = types[bestNormal.code];
    let modeKicker = '你的主类型';
    let badge = `匹配度 ${bestNormal.similarity}% · 精准命中 ${bestNormal.exact}/15 维`;
    let sub = '维度命中度较高，当前结果可视为你的第一人格画像。';
    let special = false;

    if (drunkTriggered) {
      finalType = types['DRUNK'];
      modeKicker = '隐藏人格已激活';
      badge = '匹配度 100% · 酒精异常因子已接管';
      sub = '乙醇亲和性过强，系统已直接跳过常规人格审判。';
      special = true;
    } else if (bestNormal.similarity < 60) {
      finalType = types['HHHH'];
      modeKicker = '系统强制兜底';
      badge = `标准人格库最高匹配仅 ${bestNormal.similarity}%`;
      sub = '标准人格库对你的脑回路集体罢工了，于是系统把你强制分配给了 HHHH。';
      special = true;
    }

    setResult({ rawScores, levels, finalType, modeKicker, badge, sub, special, bestNormalSimilarity: bestNormal.similarity, bestNormalExact: bestNormal.exact, bestNormalCode: bestNormal.code });
    setScreen('result');

    const slug = finalType.code === 'WOC!' ? 'WOC' : finalType.code;
    const vec = dimensionOrder.map((d) => levels[d]).join('');
    const resultUrl = `/result/${slug}/?sim=${bestNormal.similarity}&ex=${bestNormal.exact}&vec=${vec}`;
    history.pushState({ screen: 'result' }, '', resultUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  useEffect(() => {
    function onPop(e: PopStateEvent) {
      const s = e.state?.screen;
      setScreen(s === 'result' ? 'result' : 'intro');
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return (
    <div className="shell">
      {/* ── Intro ── */}
      {screen === 'intro' && (
        <section>
          {/* ── Hero: split layout ── */}
          <div className="hero-v2">
            <div className="hero-v2-text animate-children">
              <span className="eyebrow">
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden="true">
                  <circle cx="4" cy="4" r="4" fill="#6c8d71" />
                </svg>
                基于多维度心理模型 · 趣味人格测试
              </span>
              <h1 className="intro-h1">MBTI已经过时，<br />SBTI来了。</h1>
              <p className="intro-sub">30道题，27种结果。答案可能让你笑出声，也可能让你沉默三秒。</p>
              <div className="intro-stats">
                <div className="stat-chip"><span className="stat-num">27</span><span className="stat-label">种人格类型</span></div>
                <div className="stat-chip"><span className="stat-num">30</span><span className="stat-label">道趣味题目</span></div>
                <div className="stat-chip"><span className="stat-num">免费</span><span className="stat-label">无需注册</span></div>
              </div>
              <div className="hero-actions">
                <button className="btn-primary btn-lg" onClick={startTest}>开始测试</button>
                <Link href="/cross/" className="btn-ghost btn-lg hero-cross-link">
                  已知 SBTI？查交叉解读 →
                </Link>
              </div>
            </div>

            <div className="hero-v2-mosaic" aria-hidden="true">
              {(['CTRL', 'BOSS', 'SEXY', 'MONK', 'GOGO', 'DEAD'] as const).map((code) => (
                <div key={code} className="mosaic-item">
                  <img
                    src={`/image/${types[code].imgFile}`}
                    alt=""
                    width={200}
                    height={200}
                  />
                  <div className="mosaic-label">{code}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── All types marquee ── */}
          <div className="types-marquee" aria-label="所有人格类型预览">
            <div className="marquee-track">
              {[...Object.values(types), ...Object.values(types)].map((t, i) => (
                <Link key={i} href={`/result/${getSlug(t.code)}/`} className="type-chip-peek">
                  {t.code}　{t.cn}
                </Link>
              ))}
            </div>
          </div>

          <p className="intro-footer" style={{ textAlign: 'center', marginTop: 20 }}>
            原作者：<a href="https://space.bilibili.com/417038183" target="_blank" rel="noopener noreferrer">B站@蛆肉儿串儿</a>
          </p>
        </section>
      )}

      {/* ── Test ── */}
      {screen === 'test' && (
        <section>
          <div className="test-wrap card">
            <div className="topbar">
              <div className="progress">
                <span style={{ width: `${progressPercent}%` }} />
              </div>
              <div className="progress-text">{answeredCount} / {totalCount}</div>
            </div>

            <div className="question-list">
              {visibleQuestions.map((q, index) => (
                <article
                  key={q.id}
                  className={`question${unanswered.includes(q.id) ? ' unanswered' : ''}`}
                  data-qid={q.id}
                >
                  <div className="question-meta">
                    <div className="badge">第 {index + 1} 题</div>
                    <div>{q.special ? '补充题' : '维度已隐藏'}</div>
                  </div>
                  <div className="question-title">{q.text}</div>
                  <div className="options">
                    {q.options.map((opt, i) => {
                      const code = ['A', 'B', 'C', 'D'][i] ?? String(i + 1);
                      return (
                        <label key={i} className="option">
                          <input
                            type="radio"
                            name={q.id}
                            value={opt.value}
                            checked={answers[q.id] === opt.value}
                            onChange={() => handleAnswer(q.id, opt.value)}
                          />
                          <div className="option-code">{code}</div>
                          <div>{opt.label}</div>
                        </label>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>

            <div className="actions-bottom">
              <div className="hint">{hint}</div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button className="btn-ghost" onClick={() => { setScreen('intro'); history.pushState({ screen: 'intro' }, '', '/'); }}>返回首页</button>
                <button className="btn-primary" onClick={computeAndShowResult}>提交并查看结果</button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Result ── */}
      {screen === 'result' && result && (
        <section>
          <div className="result-wrap card">
            <div className="result-layout">
              <div className="result-top">
                <div className={`poster-box${result.finalType.imgFile ? '' : ' no-image'}`}>
                  {result.finalType.imgFile && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/image/${result.finalType.imgFile}`}
                      alt={`${result.finalType.code}（${result.finalType.cn}）`}
                      className="poster-image"
                      width={800}
                      height={800}
                    />
                  )}
                  <div className="poster-caption">{result.finalType.intro}</div>
                </div>

                <div className="type-box">
                  <div className="type-kicker">{result.modeKicker}</div>
                  <div className="type-name">{result.finalType.code}（{result.finalType.cn}）</div>
                  <div className="match">{result.badge}</div>
                  <div className="type-subname">{result.sub}</div>
                </div>
              </div>

              <div className="analysis-box">
                <h3>该人格的简单解读</h3>
                <p>{result.finalType.desc}</p>
              </div>

              <div className="dim-box">
                <h3>十五维度评分</h3>
                <div className="dim-list">
                  {dimensionOrder.map((dim) => {
                    const level = result.levels[dim];
                    return (
                      <div key={dim} className="dim-item">
                        <div className="dim-item-top">
                          <div className="dim-item-name">{dimensionMeta[dim].name}</div>
                          <div className="dim-item-score">{level} / {result.rawScores[dim]}分</div>
                        </div>
                        <p>{DIM_EXPLANATIONS[dim][level]}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="note-box">
                <h3>友情提示</h3>
                <p>
                  {result.special
                    ? '本测试仅供娱乐。隐藏人格和傻乐兜底都属于作者故意埋的损招，请勿把它当成医学、心理学、相学、命理学或灵异学依据。'
                    : '本测试仅供娱乐，别拿它当诊断、面试、相亲、分手、招魂、算命或人生判决书。你可以笑，但别太当真。'}
                </p>
              </div>

              <ins
                className="adsbygoogle"
                style={{ display: 'block' }}
                data-ad-client="ca-pub-5453400863646747"
                data-ad-slot="auto"
                data-ad-format="auto"
                data-full-width-responsive="true"
              />
            </div>

            <div className="result-actions">
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button className="btn-secondary" onClick={startTest}>重新测试</button>
                <button className="btn-primary" onClick={() => { history.pushState({ screen: 'intro' }, '', '/'); setScreen('intro'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>回到首页</button>
                <a
                  href={`/result/${result.finalType.code === 'WOC!' ? 'WOC' : result.finalType.code}/?sim=${result.bestNormalSimilarity}&ex=${result.bestNormalExact}&vec=${dimensionOrder.map((d) => result.levels[d]).join('')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ textDecoration: 'none' }}
                >
                  分享结果页
                </a>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
