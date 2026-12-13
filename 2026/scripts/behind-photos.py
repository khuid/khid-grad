"""[2026 전용 도구] 비하인드 보정본 사진 → public/2026/behind/
원본은 work/비하인드/보정완료/ (파일명: 공간01.jpg, 비하인드01.jpg, 아이덴티티001.jpg, 작품01.jpg …)
  DDP 전시 사진은 work/비하인드/ddp 보정/ (디디피01.jpg … → ddp01)
  큰 보기용  → <이름>.webp   (긴 변 2000 — 복사 방지 겸 웹 크기, 2026-10-23 사진 규칙과 같음)
  목록용     → <이름>-s.webp (긴 변 1000 — 격자의 보통 칸)
  <이름>은 space01, behind01, identity01, work01 처럼 영문(순서·크게 표시는 _components/behind.ts에서)
  사진의 위치 정보 등 메타데이터는 저장하지 않음. 세로 사진은 회전 정보대로 돌려서 저장.

실행 (저장소의 2026 폴더에서):
  python3 scripts/behind-photos.py ../../work/비하인드/보정완료
  python3 scripts/behind-photos.py "../../work/비하인드/ddp 보정"
"""
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageOps

src = Path(sys.argv[1])
dst = Path("public/2026/behind")
dst.mkdir(parents=True, exist_ok=True)
PREFIX = {"공간": "space", "비하인드": "behind", "아이덴티티": "identity", "작품": "work", "디디피": "ddp"}

for f in sorted(src.glob("*.jpg")):
    stem = unicodedata.normalize("NFC", f.stem)
    for ko, en in PREFIX.items():
        if stem.startswith(ko):
            name = f"{en}{int(stem[len(ko):]):02d}"
            break
    else:
        print(f"건너뜀(분류 이름 없음): {f.name}")
        continue
    im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    for suffix, edge in (("", 2000), ("-s", 1000)):
        out = im.copy()
        out.thumbnail((edge, edge), Image.LANCZOS)
        out.save(dst / f"{name}{suffix}.webp", "WEBP", quality=85, method=6)
    w, h = im.size
    print(f"{name}: {'세로' if h > w else '가로'} {w}×{h}")
