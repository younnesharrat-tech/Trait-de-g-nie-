# Icône de l'appli (accueil du téléphone) : le K et le ballon du logo, sur la pelouse.
# python3 outils/images/icone.py  →  jeu/img/icone-180.png (iPhone), icone-192.png, icone-512.png, icone-m.png (Android, marge pour les formes rondes)
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)) + '/../../'
L = Image.open(R + 'sources/logo/kickline-soccer.png').convert('RGBA')
S = 4
def decoupe(box, forme):  # une pièce du logo : la forme est tracée quatre fois plus grand, pour un bord lisse
    p = L.crop(box); m = Image.new('L', (p.width * S, p.height * S)); d = ImageDraw.Draw(m); forme(d); m = m.resize(p.size, Image.LANCZOS)
    p.putalpha(Image.fromarray((np.array(m, float) * np.array(p.getchannel('A'), float) / 255).astype('uint8'))); return p
K = [(0, 0), (520, 0), (520, 60), (452, 68), (410, 100), (346, 118), (330, 134), (307, 212), (306, 262), (318, 300), (262, 372), (0, 430)]
k = decoupe((40, 270, 560, 700), lambda d: d.polygon([(x * S, y * S) for x, y in K], 255))
C, r = (1389, 361), 129
b = decoupe((C[0] - 140, C[1] - 140, C[0] + 140, C[1] + 140), lambda d: d.ellipse([(140 - r) * S, (140 - r) * S, (140 + r) * S, (140 + r) * S], 255))
def fond(n):
    y, x = np.mgrid[0:n, 0:n] / n; t = np.clip(np.hypot(x - .42, y - .36) / .95, 0, 1)[..., None]
    f = np.array([38, 158, 122]) * (1 - t) + np.array([9, 46, 44]) * t
    f *= (1 + .035 * np.where(((x + y * .28) * 7).astype(int) % 2, 1, -1))[..., None]  # bandes de tonte
    return Image.fromarray(np.clip(f, 0, 255).astype('uint8')).convert('RGBA')
def craie(n, z):  # le trait du doigt, à la craie : des brins fins et irréguliers, qui finissent au ballon
    im = Image.new('L', (n, n)); d = ImageDraw.Draw(im); a = np.random.default_rng(4); P = np.array([(-.16, .86), (.22, 1.0), (.50, .95), (.70, .74)]); P = .5 + (P - .5) * z; P[0, 0] = -.1
    t = np.linspace(0, 1, 260)[:, None]; c = (1 - t) ** 3 * P[0] + 3 * t * (1 - t) ** 2 * P[1] + 3 * t * t * (1 - t) * P[2] + t ** 3 * P[3]; g = np.gradient(c, axis=0); g /= np.hypot(*g.T)[:, None]; N = np.stack([-g[:, 1], g[:, 0]], 1)
    for _ in range(150):
        o = np.clip(a.normal(0, .5), -1.1, 1.1); q = c + N * (o * (.012 + .030 * t) * z + np.cumsum(a.normal(0, .00035, 260))[:, None]); v = np.convolve(a.normal(0, 1, 300), np.ones(9) / 3, 'same')[:260]; e = int(a.uniform(170, 255)); w = max(1, int(a.uniform(.0015, .005) * n))
        for i in range(259):
            if v[i] > abs(o) * 1.1 - .75: d.line([tuple(q[i] * n), tuple(q[i + 1] * n)], fill=e, width=w)
    return im.filter(ImageFilter.GaussianBlur(n * .0008))
def icone(n=1024, z=1.):  # z : la taille du dessin, plus petit pour les formes rondes d'Android
    f = fond(n); c = Image.new('RGBA', (n, n), (255, 246, 227, 255)); c.putalpha(craie(n, z)); f.alpha_composite(c)
    def pose(p, w, x, y, o):  # avec une ombre portée
        w, x, y, o = w * z, .5 + (x - .5) * z, .5 + (y - .5) * z, o * z; q = p.resize((int(w * n), int(w * n * p.height / p.width)), Image.LANCZOS); e = Image.new('RGBA', (n, n)); e.paste(q, (int(x * n), int(y * n)), q)
        s = Image.new('RGBA', (n, n), (4, 24, 24, 255)); s.putalpha(e.getchannel('A').transform((n, n), Image.AFFINE, (1, 0, -o * n * .4, 0, 1, -o * n)).filter(ImageFilter.GaussianBlur(n * .014 * z)).point(lambda v: int(v * .6))); f.alpha_composite(s); f.alpha_composite(e)
    pose(k, 1.0, .05, .075, .022); pose(b, .50, .455, .42, .02); return f.convert('RGB')
if __name__ == '__main__':
    A = icone(); M = icone(z=.74)
    for nom, im, n in (('icone-180', A, 180), ('icone-192', A, 192), ('icone-512', A, 512), ('icone-m', M, 512)):
        im.resize((n, n), Image.LANCZOS).quantize(256, dither=Image.FLOYDSTEINBERG).save(R + f'jeu/img/{nom}.png', optimize=True)
    v = Image.new('RGB', (1180, 540), (40, 40, 40)); v.paste(A.resize((512, 512)), (10, 14)); v.paste(M.resize((400, 400)), (540, 14))
    for i, n in enumerate((180, 120, 60)): v.paste(A.resize((n, n), Image.LANCZOS), (960, 14 + i * 190))
    if os.environ.get('VOIR'): v.save(os.environ['VOIR'])
