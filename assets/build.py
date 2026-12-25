"""Generate the profile graphics: python3 assets/build.py"""
from html import escape
from pathlib import Path

OUT = Path(__file__).parent
SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"
THEMES = {
    "light": dict(panel="#f2f6fb", line="#d3deea", ink="#10233a", soft="#4c6078", blue="#306998", yellow="#ffd43b", track="#d9e4ef"),
    "dark": dict(panel="#111c2b", line="#26384f", ink="#eef4fb", soft="#a3b5ca", blue="#5b9bd5", yellow="#ffd43b", track="#22334a"),
}


def text(x, y, value, size, fill, weight=400, font=SANS, anchor="start"):
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}">{escape(value)}</text>')


def rect(x, y, w, h, fill, r=12, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {extra}/>'


# Hero and impact heights include 16px of empty space below, because GitHub adds no margin there.
def save(name, theme, w, h, title, body, style=""):
    (OUT / f"{name}-{theme}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img">'
        f"<title>{escape(title)}</title>{f'<style>{style}</style>' if style else ''}{''.join(body)}</svg>\n",
        encoding="utf8")


def services(c, x, y, size, gap):
    """One block that separates into 12 services, once, when the page loads."""
    out, css = [], []
    for i in range(12):
        col, row = i % 4, i // 4
        dx, dy = (1.5 - col) * gap, (1 - row) * gap
        fill = c["yellow"] if i == 6 else c["blue"]
        out.append(rect(x + col * (size + gap), y + row * (size + gap), size, size, fill, 6, f'class="s s{i}"'))
        css.append(f"@keyframes k{i}{{from{{transform:translate({dx}px,{dy}px)}}}}.s{i}{{animation-name:k{i}}}")
    css.append(".s{animation-duration:1.1s;animation-delay:.5s;animation-fill-mode:backwards;"
               "animation-timing-function:cubic-bezier(.2,.8,.2,1)}"
               "@media(prefers-reduced-motion:reduce){.s{animation:none}}")
    return out, "".join(css)


def hero(theme, c):
    title = "Agrim Sharma, Lead Python Architect and Engineering Manager"
    tiles, css = services(c, 584, 58, 46, 12)
    save("hero", theme, 840, 296, title, [
        rect(.5, .5, 839, 279, c["panel"], 16, f'stroke="{c["line"]}"'),
        text(40, 104, "Agrim Sharma", 54, c["ink"], 700),
        text(40, 146, "Lead Python Architect & Engineering Manager", 22, c["ink"], 600),
        text(40, 184, "Python backends, AWS microservices and", 18, c["soft"]),
        text(40, 210, "production generative AI. 15+ years.", 18, c["soft"]),
        *tiles, text(697, 252, "1 monolith to 12 services", 14, c["soft"], 400, MONO, "middle")], css)
    tiles, css = services(c, 32, 218, 40, 10)
    save("hero-mobile", theme, 400, 428, title, [
        rect(.5, .5, 399, 411, c["panel"], 16, f'stroke="{c["line"]}"'),
        text(30, 72, "Agrim Sharma", 46, c["ink"], 700),
        text(30, 110, "Lead Python Architect", 22, c["ink"], 600),
        text(30, 138, "& Engineering Manager", 22, c["ink"], 600),
        text(30, 174, "Python, AWS and generative AI", 18, c["soft"]),
        *tiles, text(30, 388, "1 monolith to 12 services", 15, c["soft"], 400, MONO)], css)


METRICS = [("12", "services from a 400K-line", "monolith, 20% lower cost"), ("10K+", "RAG queries a day,", "under 2s at P99"),
           ("60%", "more Kafka and Celery", "throughput, zero loss"), ("50%", "faster PostgreSQL", "queries")]


def impact(theme, c):
    border = f'stroke="{c["line"]}"'
    title = "Selected results"

    def speed(x, y, w, h):
        bar = w - 56
        return [rect(x, y, w, h, c["panel"], 14, border),
                text(x + 28, y + 76, "85% faster", 46, c["ink"], 700),
                text(x + 28, y + 108, "surgical video ML processing", 18, c["soft"]),
                text(x + 28, y + 164, "Before: about 40 min", 16, c["soft"]), rect(x + 28, y + 176, bar, 20, c["track"], 5),
                text(x + 28, y + 232, "After: 6 min", 16, c["ink"], 600), rect(x + 28, y + 244, round(bar * 6 / 40), 20, c["yellow"], 5)]

    def tile(x, y, w, h, m):
        return [rect(x, y, w, h, c["panel"], 14, border), text(x + 22, y + 56, m[0], 38, c["blue"], 700),
                text(x + 22, y + 88, m[1], 15, c["soft"]), text(x + 22, y + 109, m[2], 15, c["soft"])]

    body = speed(.5, .5, 351, 299)
    for i, m in enumerate(METRICS):
        body += tile(363.5 + (i % 2) * 244, .5 + (i // 2) * 156, 232, 143, m)
    save("impact", theme, 840, 316, title, body)
    body = speed(.5, .5, 399, 289)
    for i, m in enumerate(METRICS):
        y = 301.5 + i * 96
        body += [rect(.5, y, 399, 84, c["panel"], 14, border), text(24, y + 54, m[0], 36, c["blue"], 700),
                 text(136, y + 37, m[1], 17, c["soft"]), text(136, y + 60, m[2], 17, c["soft"])]
    save("impact-mobile", theme, 400, 690, title, body)


PROJECTS = [
    ("git-jira", "Git-Jira Integration", ["MCP servers that let AI assistants manage", "Jira issues and open GitHub pull requests."], "Python / FastAPI / MCP", ""),
    ("food-pos", "Food POS", ["Point-of-sale app with audit logging,", "one-call rollback and branch-level access."], "FastAPI / MongoDB / React", ""),
    ("genai-course", "GenAI From Scratch", ["Free interactive course: 51 lessons,", "255 questions and 12 projects."], "LLMs / RAG / Agents / MCP", ""),
    ("sdlc", "Autonomous SDLC Platform", ["AI agents that take a Jira ticket", "through to a reviewed pull request."], "LangGraph / FastAPI / Next.js", "Private"),
]


def projects(theme, c):
    for name, title, lines, stack, tag in PROJECTS:
        body = [rect(.5, .5, 409, 169, c["panel"], 14, f'stroke="{c["line"]}"'), text(24, 46, title, 21, c["ink"], 700),
                *[text(24, 78 + i * 23, line, 16, c["soft"]) for i, line in enumerate(lines)],
                text(24, 144, stack, 14, c["blue"], 600, MONO)]
        if tag:
            body.append(text(386, 144, tag, 14, c["soft"], 400, SANS, "end"))
        else:
            body.append(f'<path d="M372 46l12-12M374 34h10v10" fill="none" stroke="{c["blue"]}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>')
        save(f"project-{name}", theme, 410, 170, title, body)


def buttons():
    for name, label, fill, ink in (("portfolio", "View portfolio", "#ffd43b", "#10233a"), ("linkedin", "LinkedIn", "#306998", "#ffffff")):
        w = 160 if name == "portfolio" else 120
        (OUT / f"button-{name}.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="42" viewBox="0 0 {w} 42" role="img"><title>{label}</title>'
            + rect(0, 0, w, 42, fill, 10) + text(w / 2, 27, label, 16, ink, 600, SANS, "middle") + "</svg>\n", encoding="utf8")


for theme, colors in THEMES.items():
    hero(theme, colors)
    impact(theme, colors)
    projects(theme, colors)
buttons()
