import type { MetadataRoute } from "next";
import { DESIGNERS } from "./_components/designers";
import { CLASSES, PROJECTS } from "./_components/projects";

// 검색엔진용 페이지 목록 (khid.grad.khu.ac.kr/2026/sitemap.xml). 화면에는 안 보임.
// 디자이너·작품 데이터에서 자동으로 만들어지므로 데이터가 바뀌어도 고칠 필요 없음. 입구 entry/robots.txt가 이 주소를 알려 줌
const SITE = "https://khid.grad.khu.ac.kr";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE}${encodeURI(path)}`;
  return [
    { url: url("/2026"), priority: 1 },
    { url: url("/2026/designers") },
    { url: url("/2026/behind") },
    ...CLASSES.map((c) => ({ url: url(`/2026/projects/${c.key}`) })),
    ...PROJECTS.map((p) => ({ url: url(`/2026/projects/${p.cls}/${p.no}`) })),
    ...DESIGNERS.map((d) => ({ url: url(`/2026/designers/${d.slug}`) })),
  ];
}
