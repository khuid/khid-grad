"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type BehindPhoto, behindSrc } from "./behind";

// BEHIND 사진 격자(2026-12-11 "B 테트리스 격자") + 누르면 크게 보기.
// 칸은 3:2. 큰 사진은 2칸×2칸, 세로 사진은 1칸×2칸, 빈자리는 뒤 사진이 채움(grid-flow-dense).
// 사진 바깥 여백(위·좌우 같은 값, 아래는 그 2배) — 2026-12-12 결정:
//   모바일 12, 태블릿(768~)·데스크탑(1000~)은 띠 글씨 시작점과 같게 28 / 40(SectionBar의 px-7 / px-[40px]).
//   위·아래는 띠 위아래 흰 틈(4)까지 쳐서 띠 선 기준: 위 12/28/40(pt 8/24/36), 아래 24/56/80(pb 20/52/76)
//   좌우는 프레임 세로선(1px)이 이 div의 첫·마지막 1px이라 +1: px 13/29/41 → 선에서 12/28/40, 띠 글씨와 같은 자리
// 모바일(~767): 2열, 칸 사이 4.
// 태블릿·데스크탑(768~): 3열. 칸 사이는 768에서 6, 1440(프레임 1340)에서 10, 그 사이는 프레임 폭에 따라 고르게 → 1.779px + 0.6135cqw
//   cqw = 프레임 폭의 1%(바깥 div가 @container). 칸 높이 = 칸 폭 × 2/3:
//   모바일 ((100cqw − 26 − 4) / 2) × 2/3
//   태블릿~ ((100cqw − 2×여백 − 2×칸 사이) / 3) × 2/3 = 21.9496cqw − 13.679px(px 29) / − 19.012px(px 41)
export default function BehindGallery({ photos, label }: { photos: BehindPhoto[]; label: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="@container">
      <div className="px-[13px] pt-[8px] pb-[20px] min-[768px]:px-[29px] min-[768px]:pt-[24px] min-[768px]:pb-[52px] min-[1000px]:px-[41px] min-[1000px]:pt-[36px] min-[1000px]:pb-[76px]">
        <ul className="grid grid-flow-dense auto-rows-[calc((100cqw-30px)/3)] grid-cols-2 gap-[4px] min-[768px]:auto-rows-[calc(21.9496cqw-13.679px)] min-[1000px]:auto-rows-[calc(21.9496cqw-19.012px)] min-[768px]:grid-cols-3 min-[768px]:gap-[calc(1.779px+0.6135cqw)]">
          {photos.map((p, i) => (
            <li key={p.name} className={p.big ? "col-span-2 row-span-2" : p.portrait ? "row-span-2" : ""}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`${label} 사진 ${i + 1} 크게 보기`}
                className="group relative block size-full overflow-hidden bg-pale"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={behindSrc(p.name, !p.big)}
                  alt=""
                  loading={i < 4 ? "eager" : "lazy"}
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {open !== null && <Viewer photos={photos} index={open} onIndex={setOpen} label={label} />}
    </div>
  );
}

// 크게 보기: 화면에 잘리지 않게 사진 전체(object-contain), 좌우 넘김(버튼·키보드 ←→·밀기), 닫기(버튼·Esc·바깥 누르기).
// 번호·넘김 화살표는 회색(#A5A5A5, 사이트의 회색 보조 글자), 화살표는 올리거나 누르면 key 파랑 (2026-12-12)
function Viewer({
  photos,
  index,
  onIndex,
  label,
}: {
  photos: BehindPhoto[];
  index: number;
  onIndex: (i: number | null) => void;
  label: string;
}) {
  const n = photos.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);
  const close = useCallback(() => onIndex(null), [onIndex]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, close]);

  // 열려 있는 동안 뒤 페이지 스크롤 막기, 닫으면 원래대로
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, []);

  // 옆 사진을 미리 받아 두기
  useEffect(() => {
    for (const d of [1, -1]) new Image().src = behindSrc(photos[(index + d + n) % n].name);
  }, [index, n, photos]);

  // 태블릿~: 넘김 버튼은 화면 양쪽 가운데 높이, 번호는 화면 위 가운데(모두 화면 기준 absolute)
  // 모바일: 사진 바로 아래 한 줄에 ‹ 번호 › (2026-12-12 결정) — 사진+그 줄을 세로 가운데로 묶음.
  //   768~에서는 묶음 div가 contents라 안의 요소가 위 규칙대로 화면 기준으로 놓임
  const arrow =
    "z-10 flex size-[44px] items-center justify-center text-[#a5a5a5] transition-colors hover:text-key active:text-key min-[768px]:absolute min-[768px]:top-1/2 min-[768px]:-translate-y-1/2 min-[1000px]:size-[56px]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${label} 사진 크게 보기`}
      className="fixed inset-0 z-[100] bg-white/95"
      onClick={close}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="absolute inset-x-[16px] top-[56px] bottom-[56px] flex flex-col items-center justify-center gap-[8px] min-[768px]:contents">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={photos[index].name}
          src={behindSrc(photos[index].name)}
          alt=""
          onClick={(e) => e.stopPropagation()}
          className="min-h-0 max-w-full object-contain max-[767px]:max-h-[calc(100%-52px)] min-[768px]:absolute min-[768px]:inset-x-[72px] min-[768px]:top-[56px] min-[768px]:bottom-[56px] min-[768px]:m-auto min-[768px]:max-h-[calc(100%-112px)] min-[768px]:max-w-[calc(100%-144px)] min-[1000px]:inset-x-[96px] min-[1000px]:top-[64px] min-[1000px]:bottom-[64px] min-[1000px]:max-h-[calc(100%-128px)] min-[1000px]:max-w-[calc(100%-192px)]"
        />
        <div className="-mx-[14px] flex w-[calc(100%+28px)] shrink-0 items-center justify-between min-[768px]:contents">
          {n > 1 && (
            <button type="button" aria-label="이전 사진" onClick={(e) => (e.stopPropagation(), go(-1))} className={`${arrow} min-[768px]:left-[2px] min-[1000px]:left-[20px]`}>
              <Chevron className="-scale-x-100" />
            </button>
          )}
          <p
            lang="en"
            className="text-[14px] font-semibold tracking-[-0.04em] text-[#a5a5a5] tabular-nums min-[768px]:absolute min-[768px]:top-[16px] min-[768px]:left-1/2 min-[768px]:-translate-x-1/2 min-[1000px]:top-[20px] min-[1000px]:text-[18px]"
          >
            {index + 1} / {n}
          </p>
          {n > 1 && (
            <button type="button" aria-label="다음 사진" onClick={(e) => (e.stopPropagation(), go(1))} className={`${arrow} min-[768px]:right-[2px] min-[1000px]:right-[20px]`}>
              <Chevron />
            </button>
          )}
        </div>
      </div>
      <button
        ref={closeRef}
        type="button"
        aria-label="닫기"
        onClick={close}
        className="absolute top-[6px] right-[6px] flex size-[44px] items-center justify-center text-key transition-colors hover:text-deepblue min-[1000px]:top-[8px] min-[1000px]:right-[12px] min-[1000px]:size-[48px]"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-[22px] min-[1000px]:size-[28px]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
    </div>
  );
}

function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`size-[28px] min-[1000px]:size-[36px] ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M9 4l8 8-8 8" />
    </svg>
  );
}
