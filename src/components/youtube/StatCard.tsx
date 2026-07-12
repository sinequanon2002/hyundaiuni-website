interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
}

/** 핵심 지표 스탯 타일 — 숫자는 모노스페이스, 라벨은 보조 잉크 */
export function StatCard({ label, value, sub }: StatCardProps) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <p className="text-xs font-medium text-neutral-600">{label}</p>
      <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-neutral-900">
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-neutral-500">{sub}</p>}
    </div>
  );
}
