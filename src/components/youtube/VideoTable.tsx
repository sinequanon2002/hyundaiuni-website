"use client";

import { useMemo, useState } from "react";
import type { YoutubeVideo } from "@/lib/youtube/types";
import {
  formatDateKo,
  formatDuration,
  formatNumber,
  formatPercent,
} from "./format";

type SortKey = "publishedAt" | "viewCount" | "likeCount" | "commentCount" | "engagementRate";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "publishedAt", label: "게시일" },
  { key: "viewCount", label: "조회수" },
  { key: "likeCount", label: "좋아요" },
  { key: "commentCount", label: "댓글" },
  { key: "engagementRate", label: "참여율" },
];

function toCsv(videos: YoutubeVideo[]): string {
  const header = ["제목", "URL", "게시일", "길이(초)", "쇼츠", "조회수", "좋아요", "댓글", "참여율(%)"];
  const rows = videos.map((v) => [
    `"${v.title.replace(/"/g, '""')}"`,
    `https://www.youtube.com/watch?v=${v.id}`,
    v.publishedAt,
    String(v.durationSec),
    v.isShort ? "Y" : "N",
    String(v.viewCount),
    v.likeCount != null ? String(v.likeCount) : "",
    v.commentCount != null ? String(v.commentCount) : "",
    (v.engagementRate * 100).toFixed(2),
  ]);
  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

/** 영상 목록 테이블 — 정렬 + CSV 내보내기 (차트의 표 뷰 역할) */
export function VideoTable({ videos, channelTitle }: { videos: YoutubeVideo[]; channelTitle: string }) {
  const [sortKey, setSortKey] = useState<SortKey>("publishedAt");
  const [desc, setDesc] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const sorted = useMemo(() => {
    const arr = [...videos].sort((a, b) => {
      const av = sortKey === "publishedAt" ? a.publishedAt : (a[sortKey] ?? 0);
      const bv = sortKey === "publishedAt" ? b.publishedAt : (b[sortKey] ?? 0);
      if (av === bv) return 0;
      return (av > bv ? 1 : -1) * (desc ? -1 : 1);
    });
    return showAll ? arr : arr.slice(0, 20);
  }, [videos, sortKey, desc, showAll]);

  function onSort(key: SortKey) {
    if (key === sortKey) setDesc((d) => !d);
    else {
      setSortKey(key);
      setDesc(true);
    }
  }

  function exportCsv() {
    // BOM 추가 — Excel에서 한글 깨짐 방지
    const blob = new Blob(["﻿" + toCsv(videos)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `youtube-analysis-${channelTitle}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-neutral-900">영상 목록</h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            총 {videos.length}개 · 열 제목 클릭으로 정렬
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
        >
          CSV 내보내기
        </button>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-xs text-neutral-600">
              <th className="py-2 pr-2 font-medium">제목</th>
              {COLUMNS.map((c) => (
                <th key={c.key} className="py-2 px-2 font-medium">
                  <button
                    type="button"
                    onClick={() => onSort(c.key)}
                    className={`inline-flex items-center gap-0.5 hover:text-neutral-900 ${
                      sortKey === c.key ? "text-primary" : ""
                    }`}
                  >
                    {c.label}
                    {sortKey === c.key && <span aria-hidden>{desc ? "▾" : "▴"}</span>}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((v) => (
              <tr key={v.id} className="border-b border-neutral-100 last:border-0">
                <td className="max-w-[320px] py-2 pr-2">
                  <a
                    href={`https://www.youtube.com/watch?v=${v.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-neutral-900 hover:text-primary hover:underline"
                    title={v.title}
                  >
                    {v.isShort && (
                      <span className="mr-1 rounded bg-neutral-100 px-1 py-0.5 text-[10px] font-medium text-neutral-600">
                        쇼츠
                      </span>
                    )}
                    {v.title}
                  </a>
                  <span className="text-[11px] text-neutral-400">{formatDuration(v.durationSec)}</span>
                </td>
                <td className="whitespace-nowrap px-2 py-2 text-xs text-neutral-600">
                  {formatDateKo(v.publishedAt)}
                </td>
                <td className="px-2 py-2 font-mono text-xs tabular-nums text-neutral-900">
                  {formatNumber(v.viewCount)}
                </td>
                <td className="px-2 py-2 font-mono text-xs tabular-nums text-neutral-700">
                  {v.likeCount != null ? formatNumber(v.likeCount) : "-"}
                </td>
                <td className="px-2 py-2 font-mono text-xs tabular-nums text-neutral-700">
                  {v.commentCount != null ? formatNumber(v.commentCount) : "-"}
                </td>
                <td className="px-2 py-2 font-mono text-xs tabular-nums text-neutral-700">
                  {formatPercent(v.engagementRate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {videos.length > 20 && (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="mt-3 w-full rounded-md border border-neutral-200 py-2 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50"
        >
          {showAll ? "접기" : `전체 ${videos.length}개 보기`}
        </button>
      )}
    </div>
  );
}
