"""아바타 일러스트를 ASCII 아트로 바꿔 src/data/ascii.txt에 저장한다.

한 번 실행하고 결과 파일을 커밋한다(런타임 변환 없음).
    python scripts/make-ascii.py [원본 이미지] [폭]
배경(크림 종이색, 파란 붓질)은 공백으로 만든다.
"""
import sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'scripts' / 'avatar-source.jpg'
COLS = int(sys.argv[2]) if len(sys.argv) > 2 else 60
CHAR_ASPECT = 0.5  # 글자 폭 / 줄 높이
RAMP = ' .:-=+*#%@'  # 밝음 -> 어두움

img = Image.open(SRC).convert('RGB')
# 위아래 여백을 조금 잘라 얼굴 비중을 키운다.
w, h = img.size
img = img.crop((int(w * 0.08), int(h * 0.0), int(w * 0.92), int(h * 0.96)))
img = img.filter(ImageFilter.MedianFilter(5))
img = ImageEnhance.Contrast(img).enhance(1.25)
w, h = img.size
rows = round(COLS * (h / w) * CHAR_ASPECT)
small = img.resize((COLS, rows), Image.LANCZOS)


def is_background(r, g, b):
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    # 파란 붓질: 파랑이 빨강보다 뚜렷하게 크다.
    if b - r > 18:
        return True
    # 크림 종이: 밝고 채도가 낮다.
    if lum > 214 and max(r, g, b) - min(r, g, b) < 40:
        return True
    return False


lines = []
for y in range(rows):
    line = ''
    for x in range(COLS):
        r, g, b = small.getpixel((x, y))
        if is_background(r, g, b):
            line += ' '
            continue
        lum = 0.299 * r + 0.587 * g + 0.114 * b
        dark = 1 - lum / 255
        # 피부처럼 밝은 영역도 최소 한 단계는 찍는다.
        idx = 1 + min(len(RAMP) - 2, int(dark ** 0.9 * 1.15 * (len(RAMP) - 1)))
        line += RAMP[idx]
    lines.append(line.rstrip())

# 앞뒤 빈 줄, 공통 왼쪽 여백 제거
while lines and not lines[0].strip():
    lines.pop(0)
while lines and not lines[-1].strip():
    lines.pop()
indent = min(len(l) - len(l.lstrip()) for l in lines if l.strip())
lines = [l[indent:] for l in lines]

out = ROOT / 'src' / 'data' / 'ascii.txt'
out.write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(f'{out} ({max(map(len, lines))} x {len(lines)})')
print('\n'.join(lines))
