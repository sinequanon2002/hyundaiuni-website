/** 유튜브 분석 UI 숫자/시간 포맷 유틸 (클라이언트 공용) */

/** 12345 → "1.2만", 123456789 → "1.2억" */
export function formatCompactKo(n: number): string {
  if (!Number.isFinite(n)) return "-";
  const abs = Math.abs(n);
  if (abs >= 1e8) return `${trimZero(n / 1e8)}억`;
  if (abs >= 1e4) return `${trimZero(n / 1e4)}만`;
  if (abs >= 1e3) return n.toLocaleString("ko-KR", { maximumFractionDigits: 0 });
  return trimZero(n);
}

function trimZero(n: number): string {
  const fixed = Math.abs(n) >= 100 ? n.toFixed(0) : n.toFixed(1);
  return fixed.endsWith(".0") ? fixed.slice(0, -2) : fixed;
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString("ko-KR");
}

/** 0.0432 → "4.3%" */
export function formatPercent(ratio: number, digits = 1): string {
  return `${(ratio * 100).toFixed(digits)}%`;
}

/** 초 → "1:02:03" 또는 "4:05" */
export function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${m}:${String(r).padStart(2, "0")}`;
}

/** ISO → "2026.07.12" (KST) */
export function formatDateKo(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Seoul",
  }).replace(/\s/g, "").replace(/\.$/, "");
}

/** "2026-07" → "26.07" */
export function formatMonthShort(month: string): string {
  const [y, m] = month.split("-");
  return `${y.slice(2)}.${m}`;
}
