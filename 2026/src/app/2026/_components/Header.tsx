import Link from "next/link";

// 상단바: 흰 배경 + 아래 1px lightgray(#E4E4E4, [1] 격자선과 같은 색). 데스크탑은 Figma 원래 크기(2026-11-04 결정):
// 높이 60, 로고 높이 24, 메뉴 글자 24 Bold(이 메뉴만 쓰는 굵기), 인스타 아이콘 28(버튼 32). 메뉴 간격은 넉넉하게 44.
// 메뉴·아이콘은 중간 파랑(key-light #479AFF) → 호버 시 진한 파랑(key) + 확대(Figma 메모 "호버: 확대").
// 아이콘은 색을 바꿀 수 있게 SVG를 마스크로 쓰고 배경색으로 칠함.
// 좌우 여백: 모든 화면에서 프레임 세로선(FRAME)에 로고 왼쪽·오른쪽 끝 요소를 맞춤 = 모바일 16 / 태블릿 40 / 데스크탑 max(50, (화면-1340)/2).
// 메뉴 3개(PROJECTS·DESIGNERS·BEHIND, BEHIND 추가 2026-12-11). 배치는 화면 폭에 따라 둘(2026-12-11 사용자 결정):
//  - 모바일(~767): 로고 왼쪽 + 메뉴 오른쪽, 아이콘 없음(인스타는 푸터 @khid.2026, 학과 홈페이지는 푸터 휘장 링크로).
//    한 줄에 들어가게 로고 18 → 16, 글자 16 → 15, 메뉴 간격 16. 높이 44.
//  - 태블릿·데스크탑(768~): 왼쪽 로고 / 가운데 메뉴 3개 / 오른쪽 아이콘 2개(인스타·휘장). 태블릿(768~999)은 높이 44·글자 16·로고 18, 데스크탑(1000~)은 60·24·24.
//    가운데 메뉴가 화면 정중앙에 오도록 양옆 칸을 같은 폭(1fr)으로 둠.
// 지금 보고 있는 페이지 메뉴(current)는 진한 파랑으로 고정. 로고는 메인 페이지에선 맨 위로, 다른 페이지에선 메인으로
const NAV = [
  { key: "projects", href: "/2026/projects/spatial", label: "PROJECTS" }, // 첫 수업 탭으로 바로 (/2026/projects를 거치면 한 번 더 넘겨져서 느림)
  { key: "designers", href: "/2026/designers", label: "DESIGNERS" },
  { key: "behind", href: "/2026/behind", label: "BEHIND" },
] as const;

export type NavKey = (typeof NAV)[number]["key"];

export default function Header({ current }: { current?: NavKey }) {
  return (
    <header className="fixed top-0 right-0 left-0 z-50 border-b border-lightgray bg-white">
      <div className="flex h-[44px] items-center justify-between px-4 min-[768px]:grid min-[768px]:grid-cols-[1fr_auto_1fr] min-[768px]:px-[40px] min-[1000px]:h-[60px] min-[1000px]:px-[max(50px,calc((100%-1340px)/2))]">
        <Link href={current ? "/2026" : "#top"} aria-label="KHID 2026 홈" className="shrink-0 justify-self-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/2026/khid.svg" alt="KHID" className="block h-[16px] w-auto min-[768px]:h-[18px] min-[1000px]:h-[24px]" />
        </Link>
        {/* 메뉴 간격: 모바일 16(400 이하에서 줄어 320에서 12.8, 최소 10) / 태블릿 20 / 데스크탑 44.
            로고–PROJECTS 사이는 justify-between이 남는 폭을 다 줌(320에서도 한 줄 — 2026-12-11 실측) */}
        <nav className="flex items-center gap-[clamp(10px,4vw,16px)] min-[768px]:gap-[20px] min-[1000px]:gap-[44px]">
          {NAV.map((n) => (
            <Link
              key={n.key}
              href={n.href}
              aria-current={current === n.key ? "page" : undefined}
              className={`text-nav inline-block origin-center whitespace-nowrap transition-[color,transform] duration-200 hover:scale-110 hover:text-key ${current === n.key ? "text-key" : "text-key-light"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        {/* 오른쪽 아이콘(태블릿 이상만): 인스타 다음에 경희 휘장 → 학과 홈페이지(교수님 요청 2026-11-04, 새 탭). 휘장은 푸터 것의 위아래 빈 곳을 잘라 씀(khu-emblem-nav.svg, 37.123×24.558).
            둘 다 세로 18/24로 같게, 눈에 보이는 간격은 메뉴 글자 사이와 같게(20/44) — 인스타 누르는 영역은 -m으로 겉 크기에서 뺌.
            데스크탑은 휘장 왼쪽 끝이 가는 날개라 간격이 넓어 보여서 4 당김(40) */}
        <div className="hidden items-center justify-self-end min-[768px]:flex min-[768px]:gap-[20px] min-[1000px]:gap-[40px]">
          <a
            href="https://www.instagram.com/khid.2026/"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram @khid.2026"
            className="group -m-[3px] block p-[3px] transition-transform duration-200 hover:scale-110 min-[1000px]:-m-[4px] min-[1000px]:p-[4px]"
          >
            <span className="block size-[18px] bg-key-light transition-colors duration-200 [mask:url(/2026/instagram.svg)_center/contain_no-repeat] group-hover:bg-key min-[1000px]:size-[24px]" />
          </a>
          <a
            href="https://id.khu.ac.kr/id_kor/user/main/view.do"
            target="_blank"
            rel="noreferrer"
            aria-label="경희대학교 산업디자인학과 홈페이지"
            title="경희대학교 산업디자인학과"
            className="group block transition-transform duration-200 hover:scale-110"
          >
            <span className="block aspect-[37.123/24.558] h-[18px] bg-key-light transition-colors duration-200 [mask:url(/2026/khu-emblem-nav.svg)_center/contain_no-repeat] group-hover:bg-key min-[1000px]:h-[24px]" />
          </a>
        </div>
      </div>
    </header>
  );
}
