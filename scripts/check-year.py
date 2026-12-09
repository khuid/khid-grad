"""연도 사이트 점검 — [모든 연도 공통 도구]

그 연도 폴더에서 아래를 찾아 알려 줌(고치지는 않음):
  1. 아직 채우지 않은 "[정하기]" 표시
  2. 다른 연도 숫자(예: 2027 폴더 안의 "2026") — 이전 연도에서 가져온 코드에 그 해 날짜·주소가 남았을 수 있음
  3. 빠진 파일: 파비콘, 링크 미리보기 이미지, 연도 css
  4. 다른 연도 폴더를 불러오는 코드(import)
  5. 연결: 공통 부품 복사본이 common/과 같은지, 파일 주소 구분(assetPrefix), 진짜 주소(canonical), 입구 연결, 보안 알림 등록
2·4는 일부러 남긴 것일 수도 있으니(예: "2026년부터 시작된 전시" 문구) 하나씩 보고 판단.
2에서 확인해 보니 괜찮은 것(작품 소개글 속 "2046년", 이메일 속 숫자 등)과 3에서 일부러 안 넣기로 정한 파일
(예: 홈 화면 아이콘)은 그 연도 폴더의 check-ignore.txt(예: 2026/check-ignore.txt)에 적어 두면 다음부터 안 나옴
— 적는 법은 그 파일 맨 위 설명 참고.

실행 (저장소 맨 위 폴더에서):
  python3 scripts/check-year.py 2027
"""
import pathlib
import re
import sys

if len(sys.argv) != 2 or not sys.argv[1].isdigit():
    sys.exit("연도를 적어 주세요. 예: python3 scripts/check-year.py 2027")
YEAR = sys.argv[1]
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
YAPP = ROOT / YEAR  # 그 연도 앱(Vercel 프로젝트 하나)
APP = YAPP / "src" / "app" / YEAR
if not APP.is_dir():
    sys.exit(f"폴더가 없어요: {YEAR}/src/app/{YEAR}")

TEXT = (".ts", ".tsx", ".css", ".json", ".md")
problems = 0


def report(title, items):
    global problems
    print(f"\n■ {title}: {len(items) or '없음'}")
    for i in items:
        print("  ", i)
    problems += len(items)


# 무시 목록: 한 줄에 "파일 | 그 줄에 들어 있는 글자". 파일은 src/app/YYYY/ 기준 경로
# "#"로 시작하는 줄과 "  # "(빈칸 둘 + # + 빈칸) 뒤는 설명 — 색 값(#050202 등)은 설명으로 안 봄
# 일부러 안 넣은 파일은 "apple-icon.png | 없어도 됨"처럼 파일 이름만 적음
ignore = []
ign_file = YAPP / "check-ignore.txt"
if ign_file.exists():
    for raw in ign_file.read_text(encoding="utf-8").splitlines():
        if raw.lstrip().startswith("#"):
            continue
        raw = raw.split("  # ", 1)[0].strip()
        if "|" in raw:
            path, text = (x.strip() for x in raw.split("|", 1))
            if path and text:
                ignore.append([path, text, False])


def ignored(f, line):
    rel = f.relative_to(APP).as_posix()
    for item in ignore:
        if item[0] == rel and item[1] in line:
            item[2] = True
            return True
    return False


def ignored_file(name):
    for item in ignore:
        if item[0] == name:
            item[2] = True
            return True
    return False


files = [f for f in APP.rglob("*") if f.suffix in TEXT and f.name != "README.md"]
todo, years, imports = [], [], []
for f in files:
    for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        where = f"{f.relative_to(ROOT)}:{n}  {line.strip()[:90]}"
        if "[정하기]" in line:
            todo.append(where)
        if any(y != YEAR for y in re.findall(r"(?<!\d)20\d\d(?!\d)", line)) and not ignored(f, line):
            years.append(where)
        if re.search(r"""from\s+["'][^"']*/(?:app/)?20\d\d/""", line) and f"/{YEAR}/" not in line:
            imports.append(where)

report("아직 채우지 않은 [정하기]", todo)
report(f"{YEAR}이 아닌 연도 숫자", years)
report("다른 연도 폴더를 불러오는 코드", imports)

missing = []
if not list(APP.glob("icon*")):
    missing.append(f"파비콘: {YEAR}/src/app/{YEAR}/icon.svg (또는 icon.png)")
if not (APP / "apple-icon.png").exists() and not ignored_file("apple-icon.png"):
    missing.append(f"홈 화면 아이콘: {YEAR}/src/app/{YEAR}/apple-icon.png (180×180)")
if not (APP / f"{YEAR}.css").exists():
    missing.append(f"연도 스타일: {YEAR}/src/app/{YEAR}/{YEAR}.css")
og = [p for p in (YAPP / "public" / YEAR).glob("og*") if p.suffix in (".jpg", ".png")]
if not og:
    missing.append(f"링크 미리보기 이미지: {YEAR}/public/{YEAR}/og….jpg (1200×630)")
report("빠진 파일", missing)

# 연결 점검 — 연도 앱이 학교 도메인에서 제대로 열리려면 필요한 것들
import importlib

links = []
sync = importlib.import_module("sync-common")
for dst, text in sync.expected(YEAR).items():
    if not dst.exists() or dst.read_text(encoding="utf-8") != text:
        links.append(f"공통 부품 복사본이 common/과 다름: {dst.relative_to(ROOT)} → python3 scripts/sync-common.py {YEAR}")
if f'assetPrefix: "/{YEAR}-static"' not in (YAPP / "next.config.ts").read_text(encoding="utf-8"):
    links.append(f'{YEAR}/next.config.ts에 assetPrefix: "/{YEAR}-static" 없음 (다른 연도와 파일 주소가 겹침)')
if 'rel="canonical"' not in (YAPP / "next.config.ts").read_text(encoding="utf-8"):
    links.append(f'{YEAR}/next.config.ts에 진짜 주소(canonical) 헤더 없음 (khid-grad-{YEAR}.vercel.app 주소가 검색에 나올 수 있음)')
entry = (ROOT / "entry" / "vercel.json").read_text(encoding="utf-8")
for need in (f'"/{YEAR}"', f'"/{YEAR}/:path*"', f'"/{YEAR}-static/:path*"', f'"/{YEAR}/.*"'):
    if need not in entry:
        links.append(f"entry/vercel.json에 {need} 넘겨주기 줄 없음 (학교 도메인에서 /{YEAR}가 안 열림)")
if f'"/{YEAR}"' not in (ROOT / ".github" / "dependabot.yml").read_text(encoding="utf-8"):
    links.append(f'.github/dependabot.yml의 directories에 "/{YEAR}" 없음 (보안 알림을 못 받음)')
report("연결", links)

stale = [f"{YEAR}/check-ignore.txt: {p} | {t}  (이제 안 걸림 — 지워도 됨)" for p, t, used in ignore if not used]
if stale:
    print("\n(참고) 무시 목록 중 더 이상 해당 없는 줄:")
    for x in stale:
        print("  ", x)

print("\n문제 없음" if not problems else f"\n확인할 것 {problems}개")
