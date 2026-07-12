"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  HourPoint,
  MonthlyPoint,
  WeekdayPoint,
  YoutubeVideo,
} from "@/lib/youtube/types";
import { formatCompactKo, formatMonthShort, formatNumber } from "./format";

/* 차트 공통 스타일 — 마크는 브랜드 블루 1색, 그리드/축은 후퇴색 */
const BLUE = "#0067B8";
const BLUE_MUTED = "#7FB3DC"; // 동일 계열 저강조 (강조 대비용)
const GRID = "#E8E8E8";
const AXIS_INK = "#616161";

const axisProps = {
  tick: { fill: AXIS_INK, fontSize: 11 },
  axisLine: { stroke: GRID },
  tickLine: false as const,
};

interface TooltipRow {
  name: string;
  value: string;
}

function ChartTooltip({
  active,
  label,
  rows,
}: {
  active?: boolean;
  label?: string;
  rows: TooltipRow[];
}) {
  if (!active) return null;
  return (
    <div className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-xs shadow-md">
      {label && <p className="mb-1 font-semibold text-neutral-900">{label}</p>}
      {rows.map((r) => (
        <p key={r.name} className="text-neutral-600">
          {r.name}: <span className="font-mono font-medium text-neutral-900">{r.value}</span>
        </p>
      ))}
    </div>
  );
}

function ChartCard({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
      {desc && <p className="mt-0.5 text-xs text-neutral-500">{desc}</p>}
      <div className="mt-3 h-56">{children}</div>
    </div>
  );
}

/** 월별 업로드 수 (최근 12개월) */
export function MonthlyUploadsChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <ChartCard title="월별 업로드 수" desc="최근 12개월 · KST 기준">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tickFormatter={formatMonthShort} {...axisProps} />
          <YAxis allowDecimals={false} {...axisProps} />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.04)" }}
            content={({ active, payload, label }) => (
              <ChartTooltip
                active={active && !!payload?.length}
                label={String(label ?? "")}
                rows={[{ name: "업로드", value: `${payload?.[0]?.value ?? 0}개` }]}
              />
            )}
          />
          <Bar dataKey="uploads" fill={BLUE} radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

/** 월별 조회수 합계 (최근 12개월 업로드분) */
export function MonthlyViewsChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <ChartCard title="월별 조회수" desc="해당 월 업로드 영상의 누적 조회수">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tickFormatter={formatMonthShort} {...axisProps} />
          <YAxis tickFormatter={(v: number) => formatCompactKo(v)} {...axisProps} />
          <Tooltip
            content={({ active, payload, label }) => (
              <ChartTooltip
                active={active && !!payload?.length}
                label={String(label ?? "")}
                rows={[
                  { name: "조회수", value: formatNumber(Number(payload?.[0]?.value ?? 0)) },
                ]}
              />
            )}
          />
          <Line
            type="monotone"
            dataKey="views"
            stroke={BLUE}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: BLUE, stroke: "#fff", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

/** 요일별 업로드 분포 — 최다 요일만 강조 */
export function WeekdayChart({ data }: { data: WeekdayPoint[] }) {
  const max = Math.max(...data.map((d) => d.uploads));
  return (
    <ChartCard title="요일별 업로드" desc="가장 진한 막대 = 최다 업로드 요일">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis allowDecimals={false} {...axisProps} />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.04)" }}
            content={({ active, payload, label }) => {
              const p = payload?.[0]?.payload as WeekdayPoint | undefined;
              return (
                <ChartTooltip
                  active={active && !!p}
                  label={`${label}요일`}
                  rows={[
                    { name: "업로드", value: `${p?.uploads ?? 0}개` },
                    { name: "평균 조회수", value: formatCompactKo(p?.avgViews ?? 0) },
                  ]}
                />
              );
            }}
          />
          <Bar dataKey="uploads" radius={[4, 4, 0, 0]} maxBarSize={32}>
            {data.map((d) => (
              <Cell key={d.weekday} fill={d.uploads === max && max > 0 ? BLUE : BLUE_MUTED} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

/** 시간대별 업로드 분포 (KST) */
export function HourlyChart({ data }: { data: HourPoint[] }) {
  const max = Math.max(...data.map((d) => d.uploads));
  return (
    <ChartCard title="시간대별 업로드" desc="0~23시 · KST 기준">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis
            dataKey="hour"
            interval={2}
            tickFormatter={(h: number) => `${h}시`}
            {...axisProps}
          />
          <YAxis allowDecimals={false} {...axisProps} />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.04)" }}
            content={({ active, payload, label }) => (
              <ChartTooltip
                active={active && !!payload?.length}
                label={`${label}시`}
                rows={[{ name: "업로드", value: `${payload?.[0]?.value ?? 0}개` }]}
              />
            )}
          />
          <Bar dataKey="uploads" radius={[3, 3, 0, 0]} maxBarSize={14}>
            {data.map((d) => (
              <Cell key={d.hour} fill={d.uploads === max && max > 0 ? BLUE : BLUE_MUTED} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

/** 조회수 상위 영상 가로 막대 */
export function TopVideosChart({ videos }: { videos: YoutubeVideo[] }) {
  const data = videos.slice(0, 10).map((v) => ({
    id: v.id,
    title: v.title.length > 16 ? `${v.title.slice(0, 16)}…` : v.title,
    fullTitle: v.title,
    views: v.viewCount,
  }));

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-neutral-900">조회수 TOP 10</h3>
      <p className="mt-0.5 text-xs text-neutral-500">분석 표본 내 상위 영상</p>
      <div className="mt-3" style={{ height: Math.max(220, data.length * 34) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 48, left: 8, bottom: 0 }}
          >
            <CartesianGrid stroke={GRID} horizontal={false} />
            <XAxis type="number" tickFormatter={(v: number) => formatCompactKo(v)} {...axisProps} />
            <YAxis
              type="category"
              dataKey="title"
              width={160}
              tick={{ fill: AXIS_INK, fontSize: 11 }}
              axisLine={{ stroke: GRID }}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(0,0,0,0.04)" }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as (typeof data)[number] | undefined;
                return (
                  <ChartTooltip
                    active={active && !!p}
                    label={p?.fullTitle}
                    rows={[{ name: "조회수", value: formatNumber(p?.views ?? 0) }]}
                  />
                );
              }}
            />
            <Bar dataKey="views" fill={BLUE} radius={[0, 4, 4, 0]} maxBarSize={18} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
