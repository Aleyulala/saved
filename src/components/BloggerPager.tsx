import React from 'react';
import { Ok } from './Kare';

interface BloggerPagerProps {
  current: number;
  total: number;
  onChange: (page: number) => void;
}

/** Sayfa numaraları: ← 1 … 5 [6] 7 … 71 → (320px'te oklar alt satıra iner, hiçbir düğme 44px'in altına düşmez) */
export const BloggerPager: React.FC<BloggerPagerProps> = ({ current, total, onChange }) => {
  if (total <= 1) return null;
  const L = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 2) L.add(3);
  if (current >= total - 1) L.add(total - 2);
  const no = [...L].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  return (
    <nav className="svSyf" aria-label="Sayfalar">
      <button type="button" disabled={current === 1} title="Önceki sayfa" aria-label="Önceki sayfa" onClick={() => onChange(current - 1)}><Ok yon={-1} /></button>
      {no.map((n, i) => (
        <React.Fragment key={n}>
          {i > 0 && n - no[i - 1] > 1 && <span aria-hidden="true">…</span>}
          <button type="button" aria-current={n === current ? 'page' : undefined} aria-label={`Sayfa ${n}`} onClick={() => n !== current && onChange(n)}>{n}</button>
        </React.Fragment>
      ))}
      <button type="button" disabled={current === total} title="Sonraki sayfa" aria-label="Sonraki sayfa" onClick={() => onChange(current + 1)}><Ok yon={1} /></button>
    </nav>
  );
};
