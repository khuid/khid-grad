import type { MetadataRoute } from "next";
import { CATEGORIES } from "./_components/categories";
import { DESIGNERS, GROUPS, groupOf } from "./_components/designers";
import { WORKS } from "./_components/works";

// 검색엔진용 페이지 목록 (khid.grad.khu.ac.kr/2025/sitemap.xml). 화면에는 안 보임.
// 디자이너·작품 데이터에서 자동으로 만들어짐. 입구 entry/robots.txt가 이 주소를 알려 줌
const SITE = "https://khid.grad.khu.ac.kr";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE}${encodeURI(path)}`;
  return [
    { url: url("/2025"), priority: 1 },
    ...CATEGORIES.map((c) => ({ url: url(`/2025/projects/${c.slug}`) })),
    ...WORKS.map((w) => ({ url: url(`/2025/projects/${w.cat}/${w.id}`) })),
    ...GROUPS.map((g) => ({ url: url(`/2025/designers/${g.slug}`) })),
    ...DESIGNERS.map((d) => ({ url: url(`/2025/designers/${groupOf(d).slug}/${d.slug}`) })),
  ];
}
