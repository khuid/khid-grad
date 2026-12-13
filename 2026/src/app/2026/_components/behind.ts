// BEHIND 페이지 사진 목록. 위에서부터 이 순서대로 격자에 들어감.
// 순서·"크게(2×2)" 표시는 사용자가 순서 편집기(work/docs/비하인드-시안/editor, order.json)에서 정한 그대로(2026-12-11).
// 사진 파일은 scripts/behind-photos.py로 만든 public/2026/behind/<name>.webp(큰 보기, 긴 변 2천 px) · <name>-s.webp(목록, 긴 변 1천 px).
// portrait: 세로 사진(격자에서 1칸 폭 × 2칸 높이). big: 크게(2칸 × 2칸). 둘 다 없으면 1칸(3:2).
export type BehindPhoto = { name: string; portrait?: boolean; big?: boolean };

export const BEHIND_PHOTOS: BehindPhoto[] = [
  { name: "identity06", big: true },
  { name: "identity10" },
  { name: "identity04" },
  { name: "identity08", portrait: true },
  { name: "identity05" },
  { name: "identity02" },
  { name: "identity07", big: true },
  { name: "identity03" },
  { name: "space02", big: true },
  { name: "space01" },
  { name: "work01" },
  { name: "space05" },
  { name: "space03", big: true },
  { name: "space04", big: true },
  { name: "work02" },
  { name: "behind04", portrait: true },
  { name: "behind02" },
  { name: "behind01", big: true },
  { name: "behind03" },
  { name: "behind05" },
  { name: "behind06" },
  { name: "behind07", portrait: true },
  { name: "behind09" },
  { name: "identity12" },
];

// 내일을 여는 디자인전(DDP NEXT DESIGN) 사진 — 순서·크게는 편집기 order.json 그대로
export const DDP_PHOTOS: BehindPhoto[] = [
  { name: "ddp01", big: true },
  { name: "ddp02" },
  { name: "ddp05" },
  { name: "ddp03" },
  { name: "ddp04", big: true },
  { name: "ddp08" },
  { name: "ddp09", big: true },
  { name: "ddp07" },
  { name: "ddp06" },
];

export const behindSrc = (name: string, small = false) => `/2026/behind/${name}${small ? "-s" : ""}.webp`;
