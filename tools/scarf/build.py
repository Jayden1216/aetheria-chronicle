# 카이 전투 스프라이트의 스카프 꼬리 프레임을 만든다.
# 1) src/kb_<pose>.png(원본)에서 몸 밖으로 나간 꼬리를 지운 몸통(body)을 만들고
# 2) 원본 팔레트·1px 외곽선으로 그린 꼬리(리본)를 프레임마다 얹어
# 3) assets/adv/kb_<pose>_f0~N.png 와 kb_<pose>.png(=f0)로 저장한다.
# 실행: python3 tools/scarf/build.py [--preview out.png]
import math, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'adv')
N = 6  # 프레임 수

OL = (38, 24, 28, 255)      # 외곽선
RED = (194, 65, 53, 255)    # 기본
MID = (185, 54, 45, 255)    # 아랫면
DRK = (145, 46, 37, 255)    # 뒤집힌 면
DEP = (96, 40, 26, 255)     # 뒤집힌 면 그늘

# cut: (행, 몸 왼쪽 외곽선 열) 제어점. 그 사이 행은 보간. 외곽선 열보다 왼쪽은 꼬리라 지운다.
# tails: 앵커(x,y), 각도(도, 0=오른쪽 90=아래), 길이, 뿌리 폭, 끝 폭, 흔들림 크기, 위상
POSE = {
    'idle': dict(cut=[(48, 14), (50, 13), (57, 12), (62, 12), (63, 13)],
                 tails=[((15.5, 50.0), 186, 10.5, 4.8, 4.0, 1.4, 0.0),
                        ((14.5, 54.5), 126, 11.5, 4.6, 3.0, 1.4, 0.35)]),
    'atk': dict(cut=[(36, 13), (38, 11), (48, 11), (50, 8), (51, 8)],
                tails=[((13.5, 38.5), 180, 12.0, 4.6, 3.6, 1.5, 0.0),
                       ((12.5, 43.0), 150, 12.5, 4.6, 3.0, 1.6, 0.4)]),
    'hurt': dict(cut=[(57, 9), (58, 10), (64, 14), (66, 15), (67, 14), (68, 15), (69, 16), (70, 16)],
                 tails=[((12.5, 59.5), 146, 10.5, 4.8, 3.6, 1.4, 0.0),
                        ((12.5, 63.5), 112, 7.5, 4.2, 3.0, 1.1, 0.3)]),
    'win': dict(cut=[(47, 17), (48, 16), (49, 15), (55, 13), (56, 13), (57, 14), (59, 14), (60, 15), (61, 17)],
                tails=[((16.5, 49.5), 184, 10.5, 4.8, 4.0, 1.4, 0.0),
                       ((14.5, 53.5), 126, 9.5, 4.4, 3.0, 1.4, 0.35)]),
}


def is_red(p):
    return p[3] > 0 and p[0] > 120 and p[1] < 90


def body(src, cut):
    im = src.copy()
    W, H = im.size
    y0, y1 = cut[0][0], cut[-1][0]
    for y in range(y0, y1 + 1):
        for (ya, ca), (yb, cb) in zip(cut, cut[1:]):
            if ya <= y <= yb:
                c = round(ca + (cb - ca) * (y - ya) / max(1, yb - ya))
                break
        for x in range(0, c):
            im.putpixel((x, y), (0, 0, 0, 0))
        if c + 1 < W and im.getpixel((c + 1, y))[3] > 0:
            im.putpixel((c, y), OL)
    return im


def ribbon(W, H, anc, ang, L, w0, w1, amp, ph):
    """리본 하나를 픽셀 칠하기 표로 돌려준다: {(x,y): (t, v, flip)}"""
    a = math.radians(ang)
    dx, dy = math.cos(a), math.sin(a)
    nx, ny = -dy, dx
    if ny < 0:
        nx, ny = -nx, -ny   # 법선은 아래쪽을 향하게(아랫면 판정용)
    K = 48
    pts = []
    for i in range(K + 1):
        t = i / K
        s = t * L
        off = amp * (t ** 1.25) * math.sin(2 * math.pi * (ph - 0.9 * t))
        sag = 1.2 * t * t  # 끝이 살짝 처진다
        pts.append((anc[0] + dx * s + nx * off, anc[1] + dy * s + ny * off + sag))
    cells = {}
    for y in range(H):
        for x in range(W):
            px, py = x + 0.5, y + 0.5
            best = None
            for i in range(K):
                ax, ay = pts[i]
                bx, by = pts[i + 1]
                ex, ey = bx - ax, by - ay
                ll = ex * ex + ey * ey
                u = max(0.0, min(1.0, ((px - ax) * ex + (py - ay) * ey) / ll))
                qx, qy = ax + ex * u, ay + ey * u
                d2 = (px - qx) ** 2 + (py - qy) ** 2
                if best is None or d2 < best[0]:
                    sd = ((px - qx) * -ey + (py - qy) * ex) / math.sqrt(ll)
                    best = (d2, (i + u) / K, sd, ex, ey)
            d2, t, sd, ex, ey = best
            if d2 - sd * sd > 0.2:  # 양 끝 바깥(뿌리 뒤·끝 너머)은 칠하지 않는다
                continue
            tw = math.cos(2 * math.pi * (ph - 0.9 * t) + 1.1)  # 비틀림: 음수면 뒷면이 보인다
            w = (w0 + (w1 - w0) * t) * (0.86 + 0.14 * abs(tw))
            if abs(sd) <= w / 2:
                # 아랫면 쪽 부호 맞추기
                ln = math.hypot(ex, ey)
                down = (-ey / ln) * 0 + (ex / ln) * 1  # 세그먼트 법선(-ey,ex)의 y성분 부호
                v = (sd / (w / 2)) * (1 if down >= 0 else -1)
                cells[(x, y)] = (t, v, tw)
    return cells


def frame(bd, tails, f, W, H):
    im = bd.copy()
    ph0 = f / N
    allc = {}
    for anc, ang, L, w0, w1, amp, ph in tails:
        c = ribbon(W, H, anc, ang, L, w0, w1, amp, ph0 + ph)
        allc.update(c)
    for (x, y), (t, v, tw) in allc.items():
        if tw < -0.35:
            col = DEP if v > 0.3 else DRK
        elif v > 0.4 or (tw < 0.1 and v > -0.2):
            col = MID
        else:
            col = RED
        im.putpixel((x, y), col)
    for (x, y) in allc:
        for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + ddx, y + ddy)
            if q in allc or not (0 <= q[0] < W and 0 <= q[1] < H):
                continue
            p = bd.getpixel(q)
            if p[3] == 0 or not is_red(p):
                im.putpixel(q, OL)
    return im


def main():
    prev = []
    for pose, cfg in POSE.items():
        src = Image.open(os.path.join(HERE, 'src', 'kb_%s.png' % pose)).convert('RGBA')
        W, H = src.size
        bd = body(src, cfg['cut'])
        frs = [frame(bd, cfg['tails'], f, W, H) for f in range(N)]
        if '--preview' in sys.argv:
            prev.append([src, bd] + frs)
            continue
        for i, im in enumerate(frs):
            im.save(os.path.join(OUT, 'kb_%s_f%d.png' % (pose, i)))
        frs[0].save(os.path.join(OUT, 'kb_%s.png' % pose))
    if prev:
        S = 5
        W, H = prev[0][0].size
        out = Image.new('RGBA', (W * S * len(prev[0]), H * S * len(prev)), (120, 160, 120, 255))
        for r, row in enumerate(prev):
            for c, im in enumerate(row):
                b = Image.new('RGBA', (W, H), (120, 160, 120, 255))
                b.alpha_composite(im)
                out.paste(b.resize((W * S, H * S), Image.NEAREST), (c * W * S, r * H * S))
        out.save(sys.argv[sys.argv.index('--preview') + 1])


main()
