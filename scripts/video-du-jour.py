#!/usr/bin/env python3
# Vidéo du jour pour TikTok, Reels et Shorts (demandée par Ezechiel le 1er janv. 2027 : une vidéo prête à
# poster chaque matin avec le topo). Format vertical 1080 × 1920, sans musique (le son tendance s'ajoute
# dans l'application, pour éviter tout problème de droits).
#
# Deux formats qui alternent d'un jour à l'autre :
#   - « exemple » : le brief d'une vraie boutique générée avec Vigenia (lib/content/showcase.ts), puis sa
#     photo produit créée par l'IA et ce que l'IA a fait ;
#   - « démo » : une démo filmée de l'app (public/videos) avec une accroche différente.
# Règles : aucune promesse de gains, aucun chiffre inventé, aucun prix (ni Shopify, ni produit), pas de
# marque d'un tiers dans les briefs retenus.
#
# Usage : python3 scripts/video-du-jour.py --out DOSSIER [--date AAAA-MM-JJ] [--index N]
# Affiche un JSON : chemin de la vidéo, légende prête à copier, format et recette du jour.
import argparse, datetime, json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GREEN = "0x2fd18b"
BG = "0x0b0b0c"
W, H, FPS = 1080, 1920, 30
START = datetime.date(2027, 1, 2)  # jour 0 de la rotation
TAGS = "#shopify #ecommerce #ia #boutiqueenligne #entrepreneur"
# Briefs écartés : marque d'un tiers (par exemple CarPlay).
BRANDS = re.compile(r"carplay|iphone|apple|samsung|playstation|ps5|nintendo|xbox|tesla|dyson|stanley", re.I)


def font(*names):
    dirs = ["/usr/share/fonts/opentype/inter", "/usr/share/fonts/truetype/dejavu"]
    for n in names:
        for d in dirs:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return p
    sys.exit("Aucune police trouvée (Inter ou DejaVu)")


BOLD = font("Inter-ExtraBold.otf", "DejaVuSans-Bold.ttf")
SEMI = font("Inter-SemiBold.otf", "DejaVuSans-Bold.ttf")
CHECK = font("DejaVuSans-Bold.ttf", "Inter-ExtraBold.otf")

# Démos filmées de l'app : (fichier, vertical ?)
DEMOS = {"phone": ("lp-phone.mp4", True), "phrase": ("demo-start.mp4", False), "lien": ("demo-link.mp4", False)}
# Accroches : (démo, ligne blanche, ligne verte, sous-titre, légende)
HOOKS = [
    ("phone", "Une boutique Shopify", "créée par l'IA", "en quelques minutes",
     "Une boutique Shopify complète, créée par l'IA à partir d'un produit : textes, photos et design."),
    ("phrase", "Tu décris ton produit", "en une seule phrase", "… et l'IA construit ta boutique Shopify",
     "Une phrase sur ton produit, et l'IA prépare ta boutique Shopify : nom, textes, photos, pages."),
    ("lien", "Tu colles le lien", "d'un produit", "… et l'IA crée toute ta boutique",
     "Tu colles le lien d'un produit, l'IA crée la boutique Shopify qui va avec. Tu relis, tu ajustes, tu publies."),
    ("phone", "POV : tu colles un lien", "et l'IA fait ta boutique", "Textes, photos et design inclus",
     "POV : tu as trouvé ton produit, l'IA s'occupe de la boutique Shopify."),
    ("phrase", "Regarde l'IA créer", "une boutique Shopify", "… du brief jusqu'à la boutique prête",
     "Du brief à la boutique prête à relire : voilà ce que fait l'IA de Vigenia."),
    ("lien", "Un lien produit", "→ une boutique complète", "… nom, textes, photos et pages",
     "Un lien produit suffit pour que l'IA prépare une boutique Shopify complète."),
    ("phone", "Pas besoin de savoir coder", "pour avoir ta boutique", "L'IA fait le design et les textes",
     "Pas besoin de coder : l'IA fait le design et les textes de ta boutique Shopify, tu gardes la main."),
    ("phrase", "Ta première boutique", "sans y passer le week-end", "… l'IA fait le gros du travail",
     "Ta première boutique Shopify sans y passer des jours : l'IA fait le gros du travail, toi tu relis."),
    ("lien", "Tu veux lancer", "ta boutique en 2027 ?", "… commence par un aperçu gratuit",
     "Tu veux lancer ta boutique en 2027 ? Commence par voir ce que l'IA crée pour ton produit."),
    ("phone", "Tu as trouvé un produit ?", "Regarde ce que l'IA en fait", "Une vraie boutique Shopify, à ton nom",
     "Tu as trouvé un produit ? L'IA en fait une boutique Shopify, sur ton propre compte."),
]


def showcase():
    src = open(os.path.join(ROOT, "lib/content/showcase.ts"), encoding="utf-8").read()
    out = []
    for b in re.split(r"\n  \{\n", src.split("export const SHOWCASE")[1])[1:]:
        g = lambda k: (re.search(k + r': "([^"]*)"', b) or [None, None])[1]
        hl = re.search(r"highlights: (\[[^\]]*\])", b)
        acc = re.search(r'accent: "(#[0-9a-fA-F]{6})"', b)
        s = {"slug": g("slug"), "name": g("name"), "brief": g("brief"), "headline": g("headline"),
             "image": g("image"), "highlights": json.loads(hl.group(1)) if hl else [], "accent": acc.group(1) if acc else None}
        if s["slug"] and s["brief"] and s["image"] and not BRANDS.search(s["brief"] + s["name"] + s["headline"]):
            if os.path.exists(os.path.join(ROOT, "public", s["image"].lstrip("/"))):
                out.append(s)
    return out


def recipes():
    ex = [("exemple", s) for s in showcase()]
    de = [("demo", h) for h in HOOKS]
    out = []
    for i in range(max(len(ex), len(de))):
        if i < len(ex): out.append(ex[i])
        if i < len(de): out.append(de[i])
    return out


class Texts:
    """Fichiers texte pour drawtext (évite tout souci d'échappement)."""
    def __init__(self, d): self.d, self.n = d, 0
    def __call__(self, s):
        self.n += 1
        p = os.path.join(self.d, f"t{self.n}.txt")
        open(p, "w", encoding="utf-8").write(s)
        return p


def dt(t, text, f, size, color, y, x="(w-text_w)/2", extra=""):
    return f"drawtext=fontfile={f}:textfile={t(text)}:expansion=none:fontsize={size}:fontcolor={color}:x={x}:y={y}{extra}"


def wrap(s, n):
    # Coupe seulement aux espaces normales : l'espace insécable garde « » collés à leur mot.
    lines, cur = [], ""
    for w in s.split(" "):
        if cur and len(cur) + 1 + len(w) > n:
            lines.append(cur); cur = w
        else:
            cur = f"{cur} {w}".strip()
    return lines + ([cur] if cur else [])


def end_card(t, label):
    return (f"color=c={BG}:s={W}x{H}:d=3:r={FPS},format=yuv420p,"
            + dt(t, "Crée ta boutique", BOLD, 92, "white", 720) + ","
            + dt(t, "avec l'IA", BOLD, 92, GREEN, 835) + ","
            + dt(t, "Aperçu gratuit sur", SEMI, 56, "0xbbbbbb", 1020) + ","
            + dt(t, "vigenia.com", BOLD, 100, "white", 1100) + f",fade=t=in:st=0:d=0.4[{label}]")


def lum(hexcolor):
    r, g, b = (int(hexcolor[i:i + 2], 16) / 255 for i in (1, 3, 5))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def render_demo(hook, out, t):
    key, l1, l2, sub, _ = hook
    fname, vertical = DEMOS[key]
    src = os.path.join(ROOT, "public/videos", fname)
    if vertical:
        v = (f"[0:v]scale={W}:{H}:flags=lanczos,fps={FPS},format=yuv420p,"
             f"drawbox=x=70:y=830:w=940:h=400:color=black@0.62:t=fill:enable='lt(t,3.2)',"
             + dt(t, l1, BOLD, 78, "white", 880, extra=":enable='lt(t,3.2)'") + ","
             + dt(t, l2, BOLD, 78, GREEN, 985, extra=":enable='lt(t,3.2)'") + ","
             + dt(t, sub, SEMI, 52, "white", 1100, extra=":enable='lt(t,3.2)'") + ","
             + f"drawbox=x=(iw-380)/2:y={H - 142}:w=380:h=80:color=black@0.6:t=fill:enable='gte(t,3.2)',"
             + dt(t, "vigenia.com", SEMI, 42, "white", H - 122, extra=":enable='gte(t,3.2)'") + "[v1]")
    else:
        v = (f"[0:v]fps={FPS},split=2[a][b];"
             f"[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=28:2,eq=brightness=-0.18[bg];"
             f"[b]scale={W}:-2:flags=lanczos[fg];"
             f"[bg][fg]overlay=(W-w)/2:(H-h)/2+40,format=yuv420p,"
             + dt(t, l1, BOLD, 74, "white", 250) + ","
             + dt(t, l2, BOLD, 74, GREEN, 345) + ","
             + dt(t, sub, SEMI, 50, "white@0.92", 1500) + "[v1]")
    fc = v + ";" + end_card(t, "card") + ";[v1][card]concat=n=2:v=1:a=0[v]"
    run(["-i", src], fc, out)


def render_example(s, out, t):
    img = os.path.join(ROOT, "public", s["image"].lstrip("/"))
    accent = s["accent"] if s["accent"] and lum(s["accent"]) > 0.3 else "#2fd18b"
    accent = "0x" + accent[1:]
    brief = wrap(f"«\u00a0{s['brief']}\u00a0»", 22)
    d1, d2, d3 = 3.6, 6.0, 4.6
    # Scène 1 : le brief
    y0 = 760 - 44 * len(brief)
    s1 = (f"color=c={BG}:s={W}x{H}:d={d1}:r={FPS},format=yuv420p,"
          + dt(t, "UNE PHRASE DONNÉE À L'IA", SEMI, 40, "0x9aa0a6", y0 - 110) + ","
          + ",".join(dt(t, line, BOLD, 66, "white", y0 + i * 88, extra=f":enable='gte(t,{0.25 + i * 0.35:.2f})'") for i, line in enumerate(brief)) + ","
          + f"fade=t=in:st=0:d=0.3,fade=t=out:st={d1 - 0.3}:d=0.3[s1]")
    # Scène 2 : la photo créée par l'IA, avec un zoom lent
    frames = int(d2 * FPS)
    s2 = (f"[0:v]scale=1800:1800:force_original_aspect_ratio=decrease,pad=1800:1800:(ow-iw)/2:(oh-ih)/2:color={BG},"
          f"zoompan=z='min(zoom+0.001,1.18)':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=960x960:fps={FPS},"
          f"format=yuv420p[img];"
          f"color=c={BG}:s={W}x{H}:d={d2}:r={FPS},format=yuv420p[bg2];"
          f"[bg2][img]overlay=(W-w)/2:520:shortest=1,"
          + dt(t, "… et la boutique", BOLD, 72, "white", 250) + ","
          + dt(t, "créée par l'IA", BOLD, 72, GREEN, 345) + ","
          + dt(t, s["name"], BOLD, 80, accent, 1540) + ","
          + ",".join(dt(t, line, SEMI, 46, "white@0.9", 1660 + i * 60) for i, line in enumerate(wrap(s["headline"], 34)[:2])) + ","
          + f"fade=t=in:st=0:d=0.3,fade=t=out:st={d2 - 0.3}:d=0.3[s2]")
    # Scène 3 : ce que l'IA a fait
    # Pas de prix dans les vidéos : on écarte les points qui en contiennent.
    hl = [h for h in s["highlights"] if "€" not in h][:3] or ["Textes et pages écrits par l'IA"]
    items, y = [], 820
    for h in hl:
        items.append(dt(t, "✓", CHECK, 60, GREEN, y - 6, x="130"))
        for j, line in enumerate(wrap(h, 30)[:2]):
            items.append(dt(t, line, SEMI, 46, "white", y + j * 58, x="215"))
        y += 58 * min(2, len(wrap(h, 30))) + 70
    s3 = (f"[1:v]scale=420:420:force_original_aspect_ratio=decrease,fps={FPS},format=yuv420p[thumb];"
          f"color=c={BG}:s={W}x{H}:d={d3}:r={FPS},format=yuv420p[bg3];"
          f"[bg3][thumb]overlay=(W-w)/2:1300:shortest=1,"
          + dt(t, "Ce que l'IA a fait", BOLD, 80, "white", 560) + ","
          + dt(t, f"pour {s['name']}", BOLD, 80, accent, 660) + ","
          + ",".join(items) + ","
          + f"fade=t=in:st=0:d=0.3,fade=t=out:st={d3 - 0.3}:d=0.3[s3]")
    fc = ";".join([s1, s2, s3, end_card(t, "card")]) + ";[s1][s2][s3][card]concat=n=4:v=1:a=0[v]"
    run(["-i", img, "-loop", "1", "-t", str(d3), "-i", img], fc, out)


def run(inputs, fc, out):
    cmd = (["ffmpeg", "-v", "error", "-y"] + inputs
           + ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-filter_complex", fc,
              "-map", "[v]", "-map", f"{inputs.count('-i')}:a", "-shortest",
              "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
              "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", out])
    subprocess.run(cmd, check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--date", default=None)
    ap.add_argument("--index", type=int, default=None)
    a = ap.parse_args()
    try:
        from zoneinfo import ZoneInfo
        tz = ZoneInfo("Europe/Paris")
    except Exception:
        tz = datetime.timezone(datetime.timedelta(hours=1))
    day = datetime.date.fromisoformat(a.date) if a.date else datetime.datetime.now(tz).date()
    rs = recipes()
    i = a.index if a.index is not None else (day - START).days % len(rs)
    kind, r = rs[i]
    os.makedirs(a.out, exist_ok=True)
    out = os.path.join(a.out, f"vigenia-video-{day.isoformat()}.mp4")
    with tempfile.TemporaryDirectory() as d:
        t = Texts(d)
        if kind == "exemple":
            render_example(r, out, t)
            caption = (f"Une phrase donnée à l'IA : « {r['brief']} » Résultat : la boutique {r['name']}, "
                       f"avec ses textes, sa photo produit et son design. Tu as une idée de produit ? "
                       f"Aperçu gratuit sur vigenia.com")
            what = f"exemple {r['slug']}"
        else:
            render_demo(r, out, t)
            caption = f"{r[4]} Aperçu gratuit sur vigenia.com"
            what = f"démo {r[0]} : {r[1]} {r[2]}"
    print(json.dumps({"video": out, "legende": f"{caption}\n\n{TAGS}", "format": kind, "recette": what,
                      "jour": i, "sur": len(rs)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
