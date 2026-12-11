import type { Metadata, Viewport } from "next";
import BehindGallery from "../_components/BehindGallery";
import { BEHIND_PHOTOS, DDP_PHOTOS } from "../_components/behind";
import SectionBar, { FRAME } from "../_components/SectionBar";
import SubPage from "../_components/SubPage";

export const metadata: Metadata = {
  title: "BEHIND — KHID 2026 Graduation Exhibition",
  description: "경희대학교 산업디자인학과 2026 졸업전시 비하인드",
};

export const viewport: Viewport = {
  themeColor: "#1980FF",
};

// BEHIND: 전시 현장·비하인드 사진만 보여 주는 페이지(제목·설명·분류 없음 — 2026-12-11 결정).
// 구역은 띠 두 개로 나눔: 비하인드 BEHIND THE SCENES / "내일을 여는 디자인전 : DDP NEXT DESIGN"(2026-12-12 확정, 띄어쓰기까지 이대로 — 국문·영문 칸 나누지 않고 한 줄 글자로). 띠는 메인 [3] 띠와 같은 모양이지만 붙지 않고 같이 올라감.
// 상단바 아래 여백 12(모바일) / 24(768~) 뒤 바로 첫 띠. 사진 순서·크기는 _components/behind.ts
export default function BehindPage() {
  return (
    <SubPage current="behind">
      <div className="h-[12px] min-[768px]:h-[24px]" />
      <section aria-labelledby="behind-scenes">
        <SectionBar id="behind-scenes" ko="비하인드" en="BEHIND THE SCENES" sticky={false} />
        <div className={`mx-auto ${FRAME}`}>
          <BehindGallery photos={BEHIND_PHOTOS} label="비하인드" />
        </div>
      </section>
      <section aria-labelledby="behind-ddp">
        <SectionBar id="behind-ddp" ko="내일을 여는 디자인전 : DDP NEXT DESIGN" sticky={false} />
        <div className={`mx-auto ${FRAME}`}>
          {DDP_PHOTOS.length > 0 ? (
            <BehindGallery photos={DDP_PHOTOS} label="내일을 여는 디자인전" />
          ) : (
            <p className="px-4 py-16 text-center text-[15px] font-medium tracking-[-0.04em] text-[#a5a5a5] min-[768px]:py-24 min-[1000px]:text-[18px]">
              준비 중
            </p>
          )}
        </div>
      </section>
    </SubPage>
  );
}
