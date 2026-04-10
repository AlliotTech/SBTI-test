'use client';

import { useEffect, useState } from 'react';
import { dimensionOrder, dimensionMeta } from '@/data/questions';

interface SharedData {
  sim: string;
  ex: string;
  vec: string;
}

export default function SharedResultPanel() {
  const [data, setData] = useState<SharedData | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const sim = p.get('sim');
    const ex = p.get('ex');
    const vec = p.get('vec');
    if (sim && vec && vec.length === 15) {
      setData({ sim, ex: ex ?? '?', vec });
    }
  }, []);

  if (!data) return null;

  return (
    <div className="shared-panel">
      <div className="shared-panel-label">Ta 的测试结果</div>
      <div className="shared-panel-stats">
        匹配度 {data.sim}% · 命中 {data.ex}/15 维
      </div>

      <div className="shared-panel-dims">
        {dimensionOrder.map((dim, i) => {
          const level = data.vec[i] as 'H' | 'M' | 'L';
          return (
            <div key={dim} className="shared-dim-row">
              <span className="shared-dim-name">{dimensionMeta[dim].name}</span>
              <span className={`shared-dim-badge shared-dim-badge--${level}`}>{level}</span>
            </div>
          );
        })}
      </div>

    </div>
  );
}
