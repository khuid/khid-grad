import type { MetadataRoute } from "next";

// 검색엔진용 페이지 목록 (khid.grad.khu.ac.kr/YYYY/sitemap.xml). 화면에는 안 보임. 입구 entry/robots.txt가 이 주소를 알려 줌
// 지금은 메인 하나뿐. 디자이너·작품 페이지를 만들면 그 주소도 여기에 추가할 것 ([정하기]) — 2026/src/app/2026/sitemap.ts 참고
const SITE = "https://khid.grad.khu.ac.kr";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/YYYY`, priority: 1 }];
}
