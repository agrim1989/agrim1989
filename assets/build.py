"""Generate the profile graphics.

Run: uv run --no-project --with fonttools python assets/build.py
GitHub caches images for a few minutes; rename a file to show a change at once.
Text is drawn as outlines, so it looks the same on every device.
"""
from html import escape
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).parent
# The background matches GitHub's page, so text stays readable if an app shows the wrong theme.
THEMES = {
    "light": dict(bg="#ffffff", ink="#1b2430", soft="#5a6675", line="#d5dbe2", accent="#2f6690"),
    "dark": dict(bg="#0d1117", ink="#eef2f6", soft="#9aa7b5", line="#2b343f", accent="#8dbbe0"),
}


class Font:
    def __init__(self, name):
        self.font = TTFont(OUT / "fonts" / name)
        self.glyphs, self.cmap = self.font.getGlyphSet(), self.font.getBestCmap()
        self.upm = self.font["head"].unitsPerEm

    def width(self, value, size, track=0):
        return sum(self.glyphs[self.cmap[ord(ch)]].width * size / self.upm + track for ch in value) - track

    def draw(self, x, y, value, size, fill, track=0, anchor="start"):
        if anchor == "end":
            x -= self.width(value, size, track)
        scale, pen = size / self.upm, SVGPathPen(self.glyphs, ntos=lambda n: f"{n:.1f}".rstrip("0").rstrip("."))
        for ch in value:
            glyph = self.glyphs[self.cmap[ord(ch)]]
            glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, x, y)))
            x += glyph.width * scale + track
        return f'<path fill="{fill}" d="{pen.getCommands()}"/>'


SERIF, SANS = Font("CrimsonPro-Regular.ttf"), Font("InstrumentSans-Regular.ttf")


def rule(x1, y, x2, color):
    return f'<path d="M{x1} {y}H{x2}" stroke="{color}"/>'


def save(name, theme, w, h, title, body, style=""):
    (OUT / f"{name}-{theme}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" fill="none" role="img">'
        f"<title>{escape(title)}</title>{f'<style>{style}</style>' if style else ''}"
        f'<rect width="{w}" height="{h}" fill="{THEMES[theme]["bg"]}"/>{"".join(body)}</svg>\n', encoding="utf8")


def branches(c, x0, split, x1, mid, gap):
    """One line that becomes twelve: a monolith split into services."""
    out = []
    for i in range(12):
        y = mid + (i - 5.5) * gap
        color, width = (c["accent"], 1.8) if i == 3 else (c["soft"], 1)
        bend = split + (x1 - split) * .5
        out.append(f'<path class="b" pathLength="1" d="M{split} {mid}C{bend} {mid} {bend} {y} {x1 - 8} {y}" stroke="{color}" stroke-width="{width}"/>'
                   f'<circle class="d" cx="{x1 - 5}" cy="{y}" r="{3.2 if i == 3 else 2.2}" fill="{color}"/>')
    out.append(f'<path d="M{x0} {mid}H{split}" stroke="{c["ink"]}" stroke-width="2.4"/>')
    css = ("@keyframes draw{from{stroke-dashoffset:1}}@keyframes show{from{opacity:0}}"
           ".b{stroke-dasharray:1;animation:draw 1.6s .3s cubic-bezier(.4,0,.2,1) backwards}"
           ".d{animation:show .5s 1.7s backwards}"
           "@media(prefers-reduced-motion:reduce){.b,.d{animation:none}}")
    return out, css


def hero(theme, c):
    title = "Agrim Sharma, Lead Python Architect and Engineering Manager"
    lines, css = branches(c, 0, 250, 840, 268, 12)
    save("intro", theme, 840, 364, title, [
        SERIF.draw(-3, 92, "Agrim Sharma", 104, c["ink"], -1.5),
        SANS.draw(1, 142, "Lead Python Architect & Engineering Manager", 21, c["soft"]),
        *lines, SANS.draw(0, 250, "One monolith", 15, c["soft"]),
        SANS.draw(0, 296, "becomes twelve services", 15, c["soft"])], css)
    lines, css = branches(c, 0, 110, 400, 272, 12)
    save("intro-mobile", theme, 400, 372, title, [
        SERIF.draw(-2, 62, "Agrim Sharma", 72, c["ink"], -1),
        SANS.draw(0, 104, "Lead Python Architect", 21, c["soft"]), SANS.draw(0, 132, "& Engineering Manager", 21, c["soft"]),
        *lines, SANS.draw(0, 254, "One monolith", 15, c["soft"]),
        SANS.draw(0, 300, "twelve services", 15, c["soft"])], css)


RESULTS = [("12", "services from a", "400K-line monolith"), ("10K+", "RAG queries a day,", "under 2s at P99"),
           ("60%", "more Kafka and", "Celery throughput"), ("50%", "faster PostgreSQL", "queries")]


def results(theme, c):
    def lead(size, y, track, arrow):
        """Before and after times with an arrow between them."""
        before, gap = "~40 min", size * .25
        x = SERIF.width(before, size, track) + gap
        mid = y - size * .29
        return [SERIF.draw(-1, y, before, size, c["soft"], track),
                f'<path d="M{x:.1f} {mid:.1f}h{arrow}m-10-9l10 9-10 9" stroke="{c["accent"]}" stroke-width="2"/>',
                SERIF.draw(x + arrow + gap, y, "6 min", size, c["ink"], track)]

    title = "Selected results"
    body = lead(80, 78, -1, 52) + [SANS.draw(840, 52, "Surgical video ML", 17, c["soft"], 0, "end"),
                        SANS.draw(840, 76, "processing, 85% faster", 17, c["soft"], 0, "end"), rule(0, 116.5, 840, c["line"])]
    for i, (big, a, b) in enumerate(RESULTS):
        x = i * 218
        body += [SERIF.draw(x - 1, 178, big, 52, c["ink"], -.5), SANS.draw(x, 208, a, 16, c["soft"]), SANS.draw(x, 230, b, 16, c["soft"])]
    save("results", theme, 840, 256, title, body)
    small = lead(54, 56, -.5, 36) + [SANS.draw(0, 90, "Surgical video ML processing, 85% faster", 17, c["soft"]), rule(0, 116.5, 400, c["line"])]
    for i, (big, a, b) in enumerate(RESULTS):
        x, y = (i % 2) * 208, 176 + (i // 2) * 122
        small += [SERIF.draw(x - 1, y, big, 52, c["ink"], -.5), SANS.draw(x, y + 30, a, 17, c["soft"]), SANS.draw(x, y + 53, b, 17, c["soft"])]
    save("results-mobile", theme, 400, 376, title, small)


PROJECTS = [
    ("git-jira", "Git-Jira Integration", ["MCP servers that let AI assistants manage", "Jira issues and open GitHub pull requests"], "FastAPI, MCP", True),
    ("food-pos", "Food POS", ["Point of sale with audit logging, one-call", "rollback and branch-level access"], "FastAPI, React", True),
    ("genai-course", "GenAI From Scratch", ["A free interactive course: 51 lessons,", "255 questions and 12 projects"], "LLMs, RAG, agents", True),
    ("sdlc", "Autonomous SDLC", ["AI agents that take a Jira ticket through", "to a reviewed pull request"], "LangGraph, private", False),
]


def projects(theme, c):
    for name, title, lines, stack, linked in PROJECTS:
        def arrow(x, y):
            return [f'<path d="M{x} {y}l13-13m-11 0h11v11" stroke="{c["accent"]}" stroke-width="1.8"/>'] if linked else []

        save(f"index-{name}", theme, 840, 96, title, [
            rule(0, .5, 840, c["line"]), SERIF.draw(0, 57, title, 32, c["ink"]),
            *[SANS.draw(316, 43 + i * 24, line, 16, c["soft"]) for i, line in enumerate(lines)],
            SANS.draw(804, 43, stack, 15, c["soft"], 0, "end"), *arrow(826, 45)])
        save(f"index-{name}-mobile", theme, 400, 148, title, [
            rule(0, .5, 400, c["line"]), SERIF.draw(0, 45, title, 32, c["ink"]), *arrow(384, 42),
            *[SANS.draw(0, 74 + i * 24, line, 17, c["soft"]) for i, line in enumerate(lines)],
            SANS.draw(0, 127, stack, 15, c["accent"])])


for theme, colors in THEMES.items():
    hero(theme, colors)
    results(theme, colors)
    projects(theme, colors)
