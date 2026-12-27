import json, os, math
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

ROOT = r"E:\AgentForge-OpenVerse-Round2"
SHOTS = os.path.join(ROOT, "screenshots")
OUT_DIR = os.path.join(ROOT, "presentation")
os.makedirs(OUT_DIR, exist_ok=True)
PPTX_PATH = os.path.join(OUT_DIR, "AgentForge-OpenVerse-Round2.pptx")
CHART_PATH = os.path.join(OUT_DIR, "_eval_chart.png")

with open(os.path.join(ROOT, "tests", "eval-results.json"), "r", encoding="utf-8") as f:
    DATA = json.load(f)

EVAL = DATA["evaluation"]
UNIT = DATA["unitTests"]
ST = DATA["selfTest"]
KG = DATA["knowledgeGraph"]

# Palette
BG = RGBColor(0x07, 0x0B, 0x14)
SURFACE = RGBColor(0x10, 0x18, 0x2B)
SURFACE_2 = RGBColor(0x16, 0x22, 0x3B)
BORDER = RGBColor(0x28, 0x36, 0x55)
TEXT = RGBColor(0xF1, 0xF5, 0xF9)
TEXT_2 = RGBColor(0xCB, 0xD5, 0xE1)
MUTED = RGBColor(0x94, 0xA3, 0xB8)
INDIGO = RGBColor(0x81, 0x8C, 0xF8)
CYAN = RGBColor(0x22, 0xD3, 0xEE)
EMERALD = RGBColor(0x10, 0xB9, 0x81)
AMBER = RGBColor(0xF5, 0x9E, 0x0B)
ROSE = RGBColor(0xF4, 0x3F, 0x5E)
VIOLET = RGBColor(0xC0, 0x84, 0xFC)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
DARK_TXT = RGBColor(0x06, 0x0A, 0x14)

FONT = "Segoe UI"

# Generate high-DPI dark eval chart from real eval-results.json
def make_eval_chart():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11.4, 3.3), gridspec_kw={"width_ratios": [1.5, 1.0]})
    fig.patch.set_facecolor("#0f172a")
    for ax in (ax1, ax2):
        ax.set_facecolor("#0b1222")
        for sp in ["top", "right"]:
            ax.spines[sp].set_visible(False)
        ax.spines["left"].set_color("#334155")
        ax.spines["bottom"].set_color("#334155")
        ax.tick_params(colors="#cbd5e1", labelsize=9)

    ids = [r["id"] for r in EVAL["results"]]
    scores = [r["trustScore"] for r in EVAL["results"]]
    bars = ax1.bar(ids, scores, color="#10b981", width=0.62, edgecolor="#065f46", linewidth=0.6)
    ax1.axhline(85, color="#f59e0b", linestyle="--", linewidth=1.8, label="Trust Gate = 85")
    ax1.set_ylim(0, 118)
    ax1.set_title("Trust Score Across 12 Evaluation Prompts", color="#f1f5f9", fontsize=11.5, fontweight="bold", pad=10)
    ax1.set_ylabel("Trust Score (0-100)", color="#94a3b8", fontsize=9)
    ax1.legend(loc="lower right", facecolor="#1e293b", edgecolor="#334155", labelcolor="#fde68a", fontsize=8.5)
    for b, s in zip(bars, scores):
        ax1.text(b.get_x() + b.get_width() / 2, s + 2.2, str(s), ha="center", va="bottom", color="#e2e8f0", fontsize=8, fontweight="bold")

    # Right chart: Trust Score Before vs After Repair + Human Review Gate
    labels = ["Seeded Multi-Defect\n(Before Repair)", "After 1 Auto-Repair\nRetry (3 Fixes)", "Simulated Low\nConfidence Gate", "12-Prompt Suite\nAverage"]
    vals = [ST["trustBeforeRepair"], ST["trustAfterRepair"], ST["gatedTrustScore"], EVAL["avgTrust"]]
    cols = ["#f43f5e", "#10b981", "#f59e0b", "#22d3ee"]
    b2 = ax2.barh(labels[::-1], vals[::-1], color=cols[::-1], height=0.56)
    ax2.axvline(85, color="#f59e0b", linestyle="--", linewidth=1.6)
    ax2.set_xlim(0, 118)
    ax2.set_title("Trust Gate & Self-Repair Proof", color="#f1f5f9", fontsize=11.5, fontweight="bold", pad=10)
    ax2.set_xlabel("Trust Score", color="#94a3b8", fontsize=9)
    for bar, v in zip(b2, vals[::-1]):
        ax2.text(v + 2, bar.get_y() + bar.get_height() / 2, f"{v}/100", va="center", color="#f8fafc", fontsize=8.8, fontweight="bold")

    plt.tight_layout(pad=1.6)
    plt.savefig(CHART_PATH, dpi=220, facecolor=fig.get_facecolor())
    plt.close(fig)

make_eval_chart()

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]

def set_bg(slide, color=BG):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color

def rect(slide, x, y, w, h, fill=SURFACE, border=BORDER, radius=True, border_pt=1.2):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE
    s = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if radius:
        try:
            s.adjustments[0] = 0.06
        except Exception:
            pass
    if fill is not None:
        s.fill.solid()
        s.fill.fore_color.rgb = fill
    else:
        s.fill.background()
    if border is not None:
        s.line.color.rgb = border
        s.line.width = Pt(border_pt)
    else:
        s.line.fill.background()
    return s

def text_box(slide, x, y, w, h, text, size=16, color=TEXT, bold=False, align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP, italic=False, line_spacing=1.2):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    tf.vertical_anchor = valign
    p = tf.paragraphs[0]
    p.alignment = align
    p.line_spacing = line_spacing
    run = p.add_run()
    run.text = text
    run.font.name = FONT
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return tb

def header(slide, num, tag, title, subtitle=""):
    # Subtle top accent bar
    rect(slide, 0, 0, 13.333, 0.07, fill=CYAN, border=None, radius=False)
    text_box(slide, 0.68, 0.36, 9.0, 0.3, tag.upper(), size=11, color=CYAN, bold=True)
    text_box(slide, 0.68, 0.62, 11.4, 0.65, title, size=30, color=WHITE, bold=True)
    if subtitle:
        text_box(slide, 0.68, 1.24, 11.8, 0.42, subtitle, size=14.5, color=MUTED)
    # Footer
    text_box(slide, 0.68, 7.05, 8.0, 0.3, "AgentForge  ·  OpenVerse '26 Round 2  ·  Team AgentForge SASTRA", size=10, color=MUTED)
    text_box(slide, 11.5, 7.05, 1.15, 0.3, f"{num} / 10", size=10, color=CYAN, bold=True, align=PP_ALIGN.RIGHT)

def pill(slide, x, y, w, h, label, bg_c, fg_c, size=11):
    s = rect(slide, x, y, w, h, fill=bg_c, border=fg_c, radius=True, border_pt=1.0)
    try:
        s.adjustments[0] = 0.48
    except Exception:
        pass
    text_box(slide, x, y, w, h, label, size=size, color=fg_c, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

def add_img_fit(slide, path, x, y, max_w, max_h, add_border=True):
    from PIL import Image
    if not os.path.exists(path):
        return
    with Image.open(path) as im:
        iw, ih = im.size
    scale = min(max_w / iw, max_h / ih)
    w, h = iw * scale, ih * scale
    ox = x + (max_w - w) / 2
    oy = y + (max_h - h) / 2
    if add_border:
        rect(slide, ox - 0.05, oy - 0.05, w + 0.1, h + 0.1, fill=RGBColor(0x0B, 0x12, 0x22), border=BORDER, radius=False, border_pt=1.1)
    slide.shapes.add_picture(path, Inches(ox), Inches(oy), Inches(w), Inches(h))

# ==================== SLIDE 1: TITLE ====================
s1 = prs.slides.add_slide(blank)
set_bg(s1)
rect(s1, 0, 0, 13.333, 0.09, fill=CYAN, border=None, radius=False)
# Decorative geometric nodes on right
node_bg = rect(s1, 8.95, 1.35, 3.65, 4.7, fill=RGBColor(0x0C, 0x14, 0x26), border=RGBColor(0x1E, 0x2E, 0x4E))
pts = [(9.6, 2.2, INDIGO, "Plan"), (11.1, 2.0, CYAN, "GraphRAG"), (9.8, 3.55, VIOLET, "Build"),
       (11.3, 3.55, EMERALD, "Verify x3"), (10.55, 4.95, AMBER, "Trust Gate")]
for i in range(len(pts) - 1):
    # Thin connector bar
    ax, ay = pts[i][0] + 0.45, pts[i][1] + 0.25
    bx, by = pts[i + 1][0] + 0.45, pts[i + 1][1] + 0.25
    line = s1.shapes.add_connector(1, Inches(ax), Inches(ay), Inches(bx), Inches(by))
    line.line.color.rgb = RGBColor(0x28, 0x4B, 0x70)
    line.line.width = Pt(2.0)
for px, py, pc, pl in pts:
    rect(s1, px - 0.12, py, 1.15, 0.52, fill=SURFACE_2, border=pc, border_pt=1.8)
    text_box(s1, px - 0.12, py, 1.15, 0.52, pl, size=11, color=WHITE, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

pill(s1, 0.78, 1.28, 4.55, 0.42, "OPENVERSE '26  ·  ROUND 2 FINALIST  ·  SCORE: 82/100", RGBColor(0x17, 0x1F, 0x42), INDIGO, size=10.5)
text_box(s1, 0.78, 1.98, 7.8, 1.25, "AgentForge", size=60, color=WHITE, bold=True)
text_box(s1, 0.78, 3.22, 7.8, 1.05, "Trust-Aware Multi-Agent System for Automated Web App Generation", size=24, color=CYAN, bold=True, line_spacing=1.2)
text_box(s1, 0.78, 4.38, 7.6, 0.85, "Type one plain-English prompt. Six specialized agents plan, retrieve via GraphRAG, build, verify 3 times, repair defects, and gate delivery at 0.85 confidence.", size=15.5, color=TEXT_2)

pill(s1, 0.78, 5.55, 2.35, 0.44, "6 Specialized Agents", SURFACE_2, CYAN, size=11.5)
pill(s1, 3.32, 5.55, 2.2, 0.44, "Offline · Zero API Key", SURFACE_2, EMERALD, size=11.5)
pill(s1, 5.71, 5.55, 2.3, 0.44, "Live Working Preview", SURFACE_2, INDIGO, size=11.5)

text_box(s1, 0.78, 6.42, 11.8, 0.5, "Team AgentForge SASTRA   ·   Rajsurya Rajavijayan (R. Raj Surya)   ·   B.Tech AI & Data Science, SASTRA University, Thanjavur", size=13, color=MUTED)

# ==================== SLIDE 2: PROBLEM ====================
s2 = prs.slides.add_slide(blank)
set_bg(s2)
header(s2, 2, "The Problem", "The Real Problem Isn't Generation — It's Trust", "Small businesses, students, and startups need reliable web apps fast, without risking broken or insecure code.")

probs = [
    ("01", "Developers Are Costly & Slow", ROSE,
     "Local shops, clinics, and student founders often lack the budget and 4–8 weeks needed to hire full-stack developers for everyday tools like bookings, menus, and trackers."),
    ("02", "AI Generators Ship Unchecked Code", AMBER,
     "One-shot LLM generators are fast, yet frequently emit broken HTML tags, JS syntax errors, inline XSS handlers, external tracker scripts, and inaccessible forms."),
    ("03", "No Proof Before Launch", INDIGO,
     "Non-technical users cannot read source code to spot security flaws or broken UX. Without verification, traces, or a safety gate, users cannot trust what ships.")
]
for idx, (num, title, col, body) in enumerate(probs):
    cx = 0.68 + idx * 4.08
    rect(s2, cx, 2.0, 3.8, 3.55, fill=SURFACE, border=col, border_pt=1.6)
    text_box(s2, cx + 0.28, 2.28, 1.2, 0.6, num, size=34, color=col, bold=True)
    text_box(s2, cx + 0.28, 2.98, 3.24, 0.75, title, size=20, color=WHITE, bold=True, line_spacing=1.18)
    text_box(s2, cx + 0.28, 3.82, 3.24, 1.5, body, size=14, color=TEXT_2, line_spacing=1.35)

rect(s2, 0.68, 5.9, 11.96, 0.85, fill=RGBColor(0x13, 0x1E, 0x38), border=CYAN, border_pt=1.4)
text_box(s2, 0.95, 5.98, 11.4, 0.7, "Core Insight:  AI app builders optimize for speed of first draft. AgentForge optimizes for verified, trustworthy delivery — before the user ever clicks ship.", size=15.5, color=WHITE, bold=True, valign=MSO_ANCHOR.MIDDLE)

# ==================== SLIDE 3: SOLUTION ====================
s3 = prs.slides.add_slide(blank)
set_bg(s3)
header(s3, 3, "Our Solution", "One Prompt → Verified, Ship-Ready Web App", "AgentForge combines multi-agent specialization, GraphRAG grounding, three-pass verification, and human-in-the-loop gating.")

pillars = [
    ("Multi-Agent Pipeline", "One agent, one job: Planner, GraphRAG, Generator, and 3 independent Verifiers.", INDIGO),
    ("GraphRAG Retrieval", "2-hop traversal pulls connected components and mandatory security/UX guardrails.", CYAN),
    ("Bounded Auto-Repair", "Exact issue feedback repairs defects automatically — capped at max 3 retries.", EMERALD),
    ("0.85 Trust Gate", "Unsafe or low-confidence output holds safely in the Human Review Queue.", AMBER)
]
for i, (t, d, col) in enumerate(pillars):
    px = 0.68 + (i % 2) * 3.12
    py = 1.94 + (i // 2) * 2.18
    rect(s3, px, py, 2.9, 1.98, fill=SURFACE, border=col, border_pt=1.5)
    rect(s3, px + 0.22, py + 0.24, 0.12, 0.36, fill=col, border=None, radius=False)
    text_box(s3, px + 0.44, py + 0.20, 2.30, 0.44, t, size=14.5, color=WHITE, bold=True, valign=MSO_ANCHOR.MIDDLE)
    text_box(s3, px + 0.22, py + 0.78, 2.46, 1.05, d, size=12, color=TEXT_2, line_spacing=1.24)

# Right comparison panel
rect(s3, 7.12, 1.94, 5.52, 4.16, fill=SURFACE, border=BORDER, border_pt=1.4)
text_box(s3, 7.38, 2.14, 5.0, 0.40, "Why AgentForge Stands Apart", size=17, color=CYAN, bold=True)
rows = [
    ("Dimension", "Typical AI Builder", "AgentForge"),
    ("Verification", "None / user debugs", "3 Passes (Syntax/Sec/UX)"),
    ("Retrieval", "Flat prompt text", "26-Node GraphRAG (2-hop)"),
    ("Defect Repair", "Manual re-prompt", "Auto-Repair (max 3)"),
    ("Safety Gate", "Ships blindly", "Trust ≥ 85 or Review"),
    ("Transparency", "Black box", "Trace Log + JSON Export"),
    ("Demo Cost", "Paid API key", "Offline · Zero API Key")
]
for ri, (c1, c2, c3) in enumerate(rows):
    ry = 2.66 + ri * 0.47
    bg = SURFACE_2 if ri == 0 else (RGBColor(0x0B, 0x13, 0x24) if ri % 2 == 1 else SURFACE)
    rect(s3, 7.34, ry, 5.08, 0.44, fill=bg, border=None, radius=False)
    text_box(s3, 7.42, ry, 1.32, 0.44, c1, size=11, color=WHITE if ri == 0 else TEXT_2, bold=True, valign=MSO_ANCHOR.MIDDLE)
    text_box(s3, 8.76, ry, 1.62, 0.44, c2, size=10.5, color=WHITE if ri == 0 else MUTED, bold=(ri == 0), valign=MSO_ANCHOR.MIDDLE)
    text_box(s3, 10.40, ry, 1.96, 0.44, c3, size=10.3, color=CYAN if ri == 0 else EMERALD, bold=True, valign=MSO_ANCHOR.MIDDLE)

# ==================== SLIDE 4: ARCHITECTURE ====================
s4 = prs.slides.add_slide(blank)
set_bg(s4)
header(s4, 4, "System Architecture", "6-Agent Pipeline With Bounded Repair Loop", "Modular orchestration designed in the style of LangGraph — deterministic, inspectable, and failure-isolated.")

boxes = [
    (0.55, 2.25, 1.62, 1.45, "AGENT 1", "Planner", "Domain, palette,\nfeatures, schema", INDIGO),
    (2.42, 2.25, 1.76, 1.45, "AGENT 2", "GraphRAG", "2-hop BFS over\n26 nodes · 53 edges", CYAN),
    (4.43, 2.25, 1.68, 1.45, "AGENT 3", "Generator", "Standalone HTML5\nCSS3 + safe JS", VIOLET),
    (6.42, 1.72, 1.92, 0.8, "AGENT 4 · 30%", "Verifier: Syntax", "Tags, DOM & JS parse", RGBColor(0x38, 0xBD, 0xF8)),
    (6.42, 2.66, 1.92, 0.8, "AGENT 5 · 35%", "Verifier: Security", "XSS, scripts & CSP", EMERALD),
    (6.42, 3.60, 1.92, 0.8, "AGENT 6 · 25%", "Verifier: UX/A11y", "Labels, alt, AA ≥ 4.5:1", VIOLET),
    (8.68, 2.25, 1.88, 1.45, "POLICY GATE", "Trust Gate", "Score ≥ 85 (0.85)\nZero criticals", EMERALD),
    (10.88, 1.66, 1.88, 1.24, "≥ 85 · PASS", "Auto-Ship", "Live preview, code\n& HTML download", EMERALD),
    (10.88, 3.16, 1.88, 1.24, "< 85 · HOLD", "Human Review", "Approve & ship or\nreject → regenerate", AMBER),
]
for x, y, w, h, tag, title, desc, col in boxes:
    rect(s4, x, y, w, h, fill=SURFACE, border=col, border_pt=1.8)
    text_box(s4, x + 0.1, y + 0.08, w - 0.2, 0.24, tag, size=8.5, color=col, bold=True, align=PP_ALIGN.CENTER)
    text_box(s4, x + 0.08, y + 0.28, w - 0.16, 0.34, title, size=14.5, color=WHITE, bold=True, align=PP_ALIGN.CENTER)
    if h >= 1.0:
        text_box(s4, x + 0.08, y + 0.65, w - 0.16, h - 0.72, desc, size=10.5, color=TEXT_2, align=PP_ALIGN.CENTER, line_spacing=1.18)

# Arrows
for ax, ay, bx, by, col in [
    (2.17, 2.97, 2.42, 2.97, CYAN), (4.18, 2.97, 4.43, 2.97, CYAN),
    (6.11, 2.85, 6.42, 2.12, CYAN), (6.11, 2.97, 6.42, 3.06, CYAN), (6.11, 3.12, 6.42, 4.00, CYAN),
    (8.34, 2.12, 8.68, 2.75, EMERALD), (8.34, 3.06, 8.68, 2.97, EMERALD), (8.34, 4.00, 8.68, 3.22, EMERALD),
    (10.56, 2.72, 10.88, 2.25, EMERALD), (10.56, 3.22, 10.88, 3.74, AMBER),
]:
    ln = s4.shapes.add_connector(1, Inches(ax), Inches(ay), Inches(bx), Inches(by))
    ln.line.color.rgb = col
    ln.line.width = Pt(2.0)

# Auto-repair loop bar underneath
rect(s4, 4.43, 4.86, 3.91, 0.56, fill=RGBColor(0x3B, 0x1A, 0x05), border=AMBER, border_pt=1.8)
text_box(s4, 4.43, 4.86, 3.91, 0.56, "↺  Auto-Repair Loop  (Exact Error Feedback · Max 3 Retries)", size=11.5, color=AMBER, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
for lx, ly1, ly2 in [(7.38, 4.40, 4.86), (5.27, 4.86, 3.70)]:
    ln = s4.shapes.add_connector(1, Inches(lx), Inches(ly1), Inches(lx), Inches(ly2))
    ln.line.color.rgb = AMBER
    ln.line.width = Pt(2.0)

# Bottom key callout cards
for i, (k, v) in enumerate([
    ("One Agent, One Job", "Faults isolate cleanly to Syntax, Security, or UX instead of vague LLM failures."),
    ("Timestamped Trace Log", "Every tool call, retry, and gate decision exports directly as JSON."),
    ("Zero External Runtime", "Runs identically on GitHub Pages or offline via local browser.")
]):
    rx = 0.68 + i * 4.05
    rect(s4, rx, 5.75, 3.82, 0.98, fill=SURFACE_2, border=BORDER)
    text_box(s4, rx + 0.2, 5.86, 3.42, 0.3, k, size=13, color=CYAN, bold=True)
    text_box(s4, rx + 0.2, 6.18, 3.42, 0.48, v, size=11.5, color=TEXT_2)

# ==================== SLIDE 5: GRAPHRAG RETRIEVAL ====================
s5 = prs.slides.add_slide(blank)
set_bg(s5)
header(s5, 5, "Knowledge Grounding", "GraphRAG Retrieval Over Component Relationships", "Unlike flat text search, GraphRAG traverses typed dependencies so generated apps never omit critical guardrails.")

add_img_fit(s5, os.path.join(SHOTS, "desktop-kg-trust.png"), 0.64, 1.88, 7.65, 4.85)

cards5 = [
    (f"{KG['nodes']} Typed Nodes", "6 Domains · 13 Components · 4 Patterns · 3 Mandatory Guardrails", INDIGO),
    (f"{KG['edges']} Directed Edges", "Typed links: USES, REQUIRES, COMPOSES, PERSISTS_IN, SECURED_BY, VERIFIED_BY", CYAN),
    ("2-Hop BFS Traversal", "Seeds best domain/keyword hits, expands structural dependencies, lights up UI live", VIOLET),
    ("Policy Guardrails Always On", "XSS Escape, WCAG AA A11y, and Zero-CDN Offline nodes are always injected", EMERALD)
]
for i, (h, b, col) in enumerate(cards5):
    cy = 1.92 + i * 1.19
    rect(s5, 8.58, cy, 4.08, 1.03, fill=SURFACE, border=col, border_pt=1.5)
    text_box(s5, 8.80, cy + 0.14, 3.65, 0.32, h, size=15, color=col, bold=True)
    text_box(s5, 8.80, cy + 0.47, 3.65, 0.46, b, size=11.8, color=TEXT_2, line_spacing=1.2)

# ==================== SLIDE 6: VERIFICATION & TRUST GATE ====================
s6 = prs.slides.add_slide(blank)
set_bg(s6)
header(s6, 6, "Verification Engine", "Three-Pass Verification & 0.85 Trust Gate", "Deterministic static, security, and accessibility checks execute real code analysis before every delivery decision.")

passes = [
    ("Pass 1 · Syntax", "30% Weight", RGBColor(0x38, 0xBD, 0xF8), [
        "<!DOCTYPE html> & landmarks",
        "Balanced HTML tag stack parser",
        "Duplicate DOM id detection",
        "Real JS parse via new Function()"
    ]),
    ("Pass 2 · Security", "35% Weight", EMERALD, [
        "Inline on* handlers (XSS vector)",
        "External script / iframe blocking",
        "document.write, eval, js: URIs",
        "escapeHtml() & CSP meta header"
    ]),
    ("Pass 3 · UX & A11y", "25% Weight", VIOLET, [
        "Mobile viewport & <html lang>",
        "Explicit <label> / aria-label",
        "Image alt text & <h1> hierarchy",
        "WCAG 2.1 contrast ≥ 4.5:1"
    ])
]
for i, (pt, pw, col, items) in enumerate(passes):
    px = 0.68 + i * 4.08
    rect(s6, px, 1.88, 3.82, 2.78, fill=SURFACE, border=col, border_pt=1.7)
    pill(s6, px + 0.24, 2.10, 1.25, 0.34, pw, SURFACE_2, col, size=10)
    text_box(s6, px + 0.24, 2.54, 3.34, 0.42, pt, size=20, color=WHITE, bold=True)
    bullet_str = "\n".join("•  " + it for it in items)
    text_box(s6, px + 0.24, 3.04, 3.34, 1.48, bullet_str, size=12, color=TEXT_2, line_spacing=1.32)

# Formula + Live Proof strip
rect(s6, 0.68, 4.92, 6.2, 1.76, fill=SURFACE_2, border=INDIGO, border_pt=1.5)
text_box(s6, 0.94, 5.08, 5.7, 0.34, "Trust Score & Policy Gate Formula", size=14, color=INDIGO, bold=True)
text_box(s6, 0.94, 5.46, 5.7, 0.38, "0.30·Syntax + 0.35·Security + 0.25·UX + 0.10·GraphRAG", size=13, color=WHITE, bold=True)
text_box(s6, 0.94, 5.92, 5.7, 0.60, "Unresolved critical issue → hard-capped ≤ 62 (POLICY BLOCKED).\nScore < 85 (0.85 confidence) → routed to Human Review Queue.", size=11.6, color=TEXT_2, line_spacing=1.28)

rect(s6, 7.12, 4.92, 5.54, 1.76, fill=RGBColor(0x0E, 0x20, 0x1B), border=EMERALD, border_pt=1.6)
text_box(s6, 7.38, 5.08, 5.0, 0.34, "Verified Self-Test Proof (Live in Studio)", size=14, color=EMERALD, bold=True)
text_box(s6, 7.38, 5.46, 5.0, 0.38, f"Multi-Defect Repair:  {ST['trustBeforeRepair']} → {ST['trustAfterRepair']} / 100", size=14.5, color=WHITE, bold=True)
text_box(s6, 7.38, 5.92, 5.0, 0.60, f"Seeded XSS + Ext Script + Label fixed in {ST['retriesUsed']}/3 retry ({ST['fixesApplied']} fixes).\nSimulated Low Confidence: {ST['gatedTrustScore']}/100 → {ST['gatedDecision']}.", size=11.6, color=TEXT_2, line_spacing=1.28)

# ==================== SLIDE 7: LIVE PROTOTYPE SCREENSHOTS ====================
s7 = prs.slides.add_slide(blank)
set_bg(s7)
header(s7, 7, "Live Prototype", "Working Apps Generated In-Browser", "Real screenshots captured from the offline AgentForge studio and four generated, fully interactive web apps.")

add_img_fit(s7, os.path.join(SHOTS, "desktop-hero.png"), 0.64, 1.88, 6.1, 3.85)
text_box(s7, 0.64, 5.82, 6.1, 0.32, "AgentForge Studio — Prompt Composer, Parser & Pipeline Controls", size=11.5, color=CYAN, bold=True, align=PP_ALIGN.CENTER)

mini_apps = [
    ("app-bakery.png", "Golden Crust Bakery", 6.98, 1.88),
    ("app-clinic.png", "CarePulse Clinic Booking", 9.86, 1.88),
    ("app-portfolio.png", "Aarav Menon Portfolio", 6.98, 4.18),
    ("app-expense.png", "LedgerFlow Expense Tracker", 9.86, 4.18)
]
for fname, cap, mx, my in mini_apps:
    add_img_fit(s7, os.path.join(SHOTS, fname), mx, my, 2.74, 1.85)
    text_box(s7, mx, my + 1.88, 2.74, 0.3, cap, size=10.5, color=TEXT_2, bold=True, align=PP_ALIGN.CENTER)

rect(s7, 0.64, 6.24, 6.1, 0.52, fill=SURFACE_2, border=BORDER)
text_box(s7, 0.84, 6.24, 5.7, 0.52, "Every app validates forms, adds/deletes items, filters categories, runs offline, and ships zero external scripts.", size=11.5, color=TEXT_2, valign=MSO_ANCHOR.MIDDLE)

# ==================== SLIDE 8: EVALUATION RESULTS ====================
s8 = prs.slides.add_slide(blank)
set_bg(s8)
header(s8, 8, "Measured Evaluation", "Real Automated Test & Benchmark Results", "All numbers below are generated directly from tests/eval-results.json by running node tests/run-tests.js.")

kpis = [
    (f"{UNIT['passed']} / {UNIT['total']}", f"Unit Tests ({UNIT['passRate']}%)", EMERALD),
    (f"{EVAL['passed']} / {EVAL['total']}", f"Eval Prompts ({EVAL['passRate']}%)", CYAN),
    (f"{EVAL['avgTrust']} / 100", "Average Trust Score", INDIGO),
    (f"{EVAL['avgTimeMs']} ms", "Avg Pipeline Latency", VIOLET)
]
for i, (val, lbl, col) in enumerate(kpis):
    kx = 0.68 + i * 3.04
    rect(s8, kx, 1.88, 2.82, 1.12, fill=SURFACE, border=col, border_pt=1.6)
    text_box(s8, kx + 0.16, 1.98, 2.5, 0.56, val, size=29, color=col, bold=True, align=PP_ALIGN.CENTER)
    text_box(s8, kx + 0.16, 2.58, 2.5, 0.32, lbl, size=12, color=TEXT_2, bold=True, align=PP_ALIGN.CENTER)

add_img_fit(s8, CHART_PATH, 0.64, 3.22, 12.04, 3.18)
text_box(s8, 0.68, 6.46, 12.0, 0.44, "Domains tested: Bakery, Clinic, Portfolio, Expense, Cafe, Grocery, Restaurant, Fitness, Events, Tasks, Travel, Invoice  ·  100% offline, zero API key.", size=12, color=MUTED, align=PP_ALIGN.CENTER)

# ==================== SLIDE 9: ROADMAP ====================
s9 = prs.slides.add_slide(blank)
set_bg(s9)
header(s9, 9, "Production Roadmap", "From Offline Prototype to LangGraph + Neo4j + FastAPI", "Honest architectural bridge from our Round 2 browser demo to a full-stack cloud platform.")

phases = [
    ("PHASE 1 · DONE", "Round 2 Prototype", EMERALD, "Offline HTML/CSS/JS studio, 26-node GraphRAG, 3-pass verifier, auto-repair & 12-prompt eval."),
    ("PHASE 2 · Q1 2027", "LangGraph + Neo4j", CYAN, "Stateful multi-agent graph with persistent Neo4j index, Cypher queries & AST retrieval."),
    ("PHASE 3 · Q2 2027", "FastAPI + Next.js", INDIGO, "Full-stack app generation, TS compile pass, Docker sandboxes & WebSocket live trace."),
    ("PHASE 4 · Q3 2027", "Voice & Store", VIOLET, "Tamil & English voice prompts, payment templates, 1-click deploy & template store.")
]
for i, (ph, title, col, desc) in enumerate(phases):
    px = 0.68 + i * 3.04
    rect(s9, px, 2.02, 2.82, 2.55, fill=SURFACE, border=col, border_pt=1.7)
    pill(s9, px + 0.2, 2.22, 1.55, 0.34, ph, SURFACE_2, col, size=9.5)
    text_box(s9, px + 0.2, 2.72, 2.42, 0.42, title, size=16.5, color=WHITE, bold=True)
    text_box(s9, px + 0.2, 3.24, 2.42, 1.15, desc, size=11.8, color=TEXT_2, line_spacing=1.26)

# Mapping strip
rect(s9, 0.68, 4.92, 11.96, 1.72, fill=SURFACE_2, border=BORDER)
text_box(s9, 0.94, 5.06, 11.4, 0.36, "Prototype  →  Production Mapping", size=14.5, color=CYAN, bold=True)
maps = [
    ("Agent Loop", "JS Pipeline → LangGraph"),
    ("Knowledge Graph", "JSON Graph → Neo4j"),
    ("Backend & Trace", "Browser → FastAPI + WS"),
    ("Output Runtime", "HTML → Next.js + Docker")
]
for i, (k, v) in enumerate(maps):
    mx = 0.94 + i * 2.92
    rect(s9, mx, 5.52, 2.68, 0.88, fill=SURFACE, border=BORDER)
    text_box(s9, mx + 0.14, 5.64, 2.4, 0.26, k, size=10.2, color=MUTED, bold=True)
    text_box(s9, mx + 0.14, 5.92, 2.4, 0.34, v, size=11.3, color=WHITE, bold=True)

# ==================== SLIDE 10: TEAM & THANK YOU ====================
s10 = prs.slides.add_slide(blank)
set_bg(s10)
rect(s10, 0, 0, 13.333, 0.09, fill=CYAN, border=None, radius=False)
text_box(s10, 0.68, 0.42, 8.0, 0.32, "TEAM & TRANSPARENCY", size=11, color=CYAN, bold=True)
text_box(s10, 0.68, 0.72, 11.8, 0.82, "Thank You — AgentForge SASTRA", size=40, color=WHITE, bold=True)

rect(s10, 0.68, 1.92, 7.15, 2.85, fill=SURFACE, border=INDIGO, border_pt=1.8)
avatar = rect(s10, 1.02, 2.34, 1.25, 1.25, fill=INDIGO, border=None)
text_box(s10, 1.02, 2.34, 1.25, 1.25, "RR", size=34, color=DARK_TXT, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
text_box(s10, 2.55, 2.28, 4.95, 0.46, "Rajsurya Rajavijayan", size=24, color=WHITE, bold=True)
text_box(s10, 2.55, 2.78, 4.95, 0.34, "R. Raj Surya · Solo Team Lead · Round 1 Score: 82/100", size=12.5, color=CYAN, bold=True)
text_box(s10, 2.55, 3.22, 4.95, 1.25, "Final-year B.Tech Artificial Intelligence & Data Science\nSASTRA University, Thanjavur, Tamil Nadu\n\nFocus: Agentic AI workflows, verification guardrails,\nGraphRAG systems & trust-first rapid prototyping.", size=12.6, color=TEXT_2, line_spacing=1.28)

rect(s10, 8.15, 1.92, 4.5, 2.85, fill=SURFACE_2, border=EMERALD, border_pt=1.6)
text_box(s10, 8.42, 2.18, 3.96, 0.38, "What Judges Can Try Live", size=16.5, color=EMERALD, bold=True)
text_box(s10, 8.42, 2.66, 3.96, 1.92,
         "1. Click any of the 4 example prompts\n"
         "2. Toggle defect injection to see auto-repair\n"
         "3. Trigger < 0.85 Human Review Queue\n"
         "4. Test live app preview & download HTML\n"
         "5. Run the 12-prompt Evaluation Dashboard",
         size=12.2, color=TEXT_2, line_spacing=1.42)

rect(s10, 0.68, 5.12, 11.97, 1.15, fill=RGBColor(0x11, 0x19, 0x33), border=BORDER)
text_box(s10, 0.96, 5.26, 11.4, 0.3, "HONEST AI-ASSISTED DEVELOPMENT NOTE", size=10.5, color=INDIGO, bold=True)
text_box(s10, 0.96, 5.56, 11.4, 0.6, "Built with AI-assisted development (Antigravity / Gemini). Architecture, 6-agent responsibilities, verification rules, trust-gate thresholds, evaluation prompts, and automated testing were designed and directed by Rajsurya Rajavijayan. We verify every claim transparently with runnable tests.", size=12.5, color=TEXT_2, line_spacing=1.28)

text_box(s10, 0.68, 6.62, 11.97, 0.45, "OpenVerse '26  ·  Trust-Aware AI for Students, Small Businesses & Startups  ·  Zero API Key  ·  GitHub Pages Live", size=13, color=CYAN, bold=True, align=PP_ALIGN.CENTER)

prs.save(PPTX_PATH)
print("Saved PPTX:", PPTX_PATH, f"({os.path.getsize(PPTX_PATH):,} bytes)")
