import asyncio, os, subprocess, math, wave, io
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import edge_tts
import imageio_ffmpeg

ROOT = r"E:\AgentForge-OpenVerse-Round2"
SHOTS = os.path.join(ROOT, "screenshots")
OUT_DIR = os.path.join(ROOT, "video")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)
OUT_MP4 = os.path.join(OUT_DIR, "AgentForge-Demo-3min.mp4")

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100

VOICE = "en-IN-PrabhatNeural"
W, H = 1280, 720
FPS = 12  # Smooth pans/pulses for screen-recording slides, ultra-fast encode & crisp quality

# Load Windows fonts cleanly
def get_font(size, bold=False):
    candidates = (
        [r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"]
        if bold else
        [r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\arial.ttf"]
    )
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()

F_H1 = get_font(48, bold=True)
F_H2 = get_font(28, bold=True)
F_BODY = get_font(19, bold=False)
F_CAP = get_font(21, bold=True)
F_SM = get_font(15, bold=True)
F_XS = get_font(13, bold=False)

# Exact narration faithfully following DEMO-SCRIPT.md timestamps (0:00 -> ~3:00!)
SCENES = [
    {
        "id": "01_intro",
        "chapter": "01 · Introduction",
        "narration": "Hi, I am Rajsurya from team AgentForge SASTRA, finalist at OpenVerse twenty-six with a Round 1 score of eighty-two. This is AgentForge — a trust-aware multi-agent system for automated web app generation, running completely offline in your browser with zero API key.",
        "caption": "Hi, I am Rajsurya, team AgentForge SASTRA. This is AgentForge — trust-aware multi-agent web app generation.",
        "type": "title",
        "target_dur": 16.0
    },
    {
        "id": "02_problem",
        "chapter": "02 · The Problem",
        "narration": "Small shops, clinics, and student startups need working web apps fast. Hiring developers is expensive and slow. Today's AI generators are fast, but they often ship broken tags, inline security holes, and missing labels — and nobody checks them. The real problem isn't generation. It's trust.",
        "caption": "Problem: small shops need websites, developers are costly, AI generators make unchecked mistakes.",
        "type": "problem",
        "target_dur": 19.0
    },
    {
        "id": "03_prompt",
        "chapter": "03 · Live Prompt & Launch",
        "narration": "Now watch the live prototype. I type one plain-English prompt: build a warm amber bakery website called Golden Crust Bakery with menu categories, an order cart, a validated order form, and customer reviews. Notice how AgentForge instantly parses the domain, palette, and features before I hit run.",
        "caption": "One prompt: bakery website with menu and order form. AgentForge detects domain, palette & features.",
        "type": "image",
        "img": "desktop-hero.png",
        "badge": "Prompt Parsed Live → Bakery · Amber · 6 Features",
        "target_dur": 16.0
    },
    {
        "id": "04_graphrag",
        "chapter": "04 · Planner & GraphRAG",
        "narration": "Now six specialized agents go to work. The Planner creates the task plan and data model. Next, the GraphRAG Retriever runs a two-hop traversal across twenty-six typed nodes and fifty-three edges in our knowledge graph. Watch the matching component, pattern, and mandatory security guardrail nodes light up live.",
        "caption": "Planner makes plan. GraphRAG Retriever lights up matching nodes across 26 nodes & 53 edges.",
        "type": "image",
        "img": "desktop-pipeline-kg-trust.png",
        "badge": "2-Hop BFS Retrieval · XSS, A11y & Offline Guardrails On",
        "target_dur": 17.0
    },
    {
        "id": "05_verify",
        "chapter": "05 · Generator & 3 Verifiers",
        "narration": "The Generator assembles a complete single-file HTML5, CSS, and JavaScript web app with zero external scripts. Immediately, three independent verifiers check the actual code: Pass 1 validates syntax and balanced tags, Pass 2 scans for XSS vectors and inline event handlers, and Pass 3 audits labels, viewport, and WCAG color contrast.",
        "caption": "Generator builds app. Three verifiers check: Syntax (30%), Security (35%), and UX/A11y (25%).",
        "type": "image",
        "img": "desktop-arch.png",
        "badge": "6 Agents + Bounded Repair Loop (Max 3)",
        "target_dur": 18.0
    },
    {
        "id": "06_repair",
        "chapter": "06 · Trust Score & Auto-Repair",
        "narration": "Let's prove the safety loop works. Here I injected three real defects at once: an inline XSS handler, an external script tag, and a missing form label. Before repair, the trust score drops to sixty-two and blocks shipping. The auto-repair agent catches all three, patches them in one bounded retry out of three, and pushes the score back to one hundred.",
        "caption": "Seeded XSS + missing label + external script caught! Auto-repaired: 62 → 100 in 1/3 retry.",
        "type": "image",
        "img": "desktop-review-queue.png",
        "badge": "Retry #1/3 Applied: SEC-01, SEC-02 & UX-03 FIXED",
        "target_dur": 18.0
    },
    {
        "id": "07_preview",
        "chapter": "07 · Live Generated Apps",
        "narration": "Every generated app runs live inside a sandboxed preview right here — plus syntax-highlighted code with copy and download buttons. Look at the four flagship apps built from one prompt each: Golden Crust Bakery with a live cart, CarePulse Clinic with slot booking, Aarav Menon Portfolio with project modals, and LedgerFlow Expense Tracker with live SVG charts and CSV export.",
        "caption": "Live apps work offline: Bakery cart, Clinic booking, Portfolio modal & Expense SVG chart.",
        "type": "gallery",
        "imgs": ["app-bakery.png", "app-clinic.png", "app-portfolio.png", "app-expense.png"],
        "labels": ["Golden Crust Bakery · Cart & Form", "CarePulse Clinic · Slot Picker", "Aarav Menon · Project Portfolio", "LedgerFlow · Expense SVG Chart"],
        "target_dur": 24.0
    },
    {
        "id": "08_eval",
        "chapter": "08 · 12-Prompt Evaluation",
        "narration": "Next is the automated evaluation dashboard. One click runs twelve real-world prompts end-to-end across bakery, clinic, portfolio, expense, cafe, grocery, restaurant, fitness, events, tasks, travel, and invoicing. Twelve out of twelve pass with one hundred percent pass rate, an average trust score of one hundred, and roughly one millisecond per deterministic run — backed by thirty-five passing automated tests.",
        "caption": "Evaluation dashboard: 12/12 prompts PASS (100%), avg trust 100/100, 35/35 unit tests.",
        "type": "image",
        "img": "desktop-eval.png",
        "badge": "35/35 Unit Tests · 12/12 Eval Prompts · 100% Pass",
        "target_dur": 18.0
    },
    {
        "id": "09_gate",
        "chapter": "09 · Human Review Gate",
        "narration": "And when confidence falls below zero point eight five — or any critical issue stays unresolved — AgentForge refuses to ship silently. Here it scores seventy-four and stops inside the Human Review Queue, where an operator can Approve and Ship, or Reject and send it right back to the Generator. That is trust-aware AI.",
        "caption": "Confidence below 0.85 → Human Review Queue stops unsafe app! Approve ships, Reject retries.",
        "type": "image",
        "img": "desktop-review-queue.png",
        "badge": "Trust Gate Policy: Score < 85 → Human Review",
        "target_dur": 15.0
    },
    {
        "id": "10_outro",
        "chapter": "10 · Thank You",
        "narration": "Thank you for watching. We are Team AgentForge SASTRA, bringing trustworthy multi-agent web app generation to students, small businesses, and startups.",
        "caption": "Thank you! Team AgentForge SASTRA · OpenVerse '26 Round 2.",
        "type": "outro",
        "target_dur": 10.0
    }
]

async def synth_clip(text, mp3_path, wav_raw_path):
    # Apply gentle 1.32x pitch-preserving tempo so total film lands right at ~2:56 (under 3:00 cap!)
    if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 4096:
        subprocess.run(
            [FFMPEG, "-y", "-i", mp3_path, "-af", "atempo=1.32", "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", wav_raw_path],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True
        )
        return
    voices_to_try = [VOICE, VOICE, "en-IN-NeerjaNeural", "en-US-AndrewNeural"]
    last_err = None
    for idx, v in enumerate(voices_to_try):
        try:
            comm = edge_tts.Communicate(text, v, rate="+10%")
            await comm.save(mp3_path)
            if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 2048:
                subprocess.run(
                    [FFMPEG, "-y", "-i", mp3_path, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", wav_raw_path],
                    stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True
                )
                return
        except Exception as e:
            last_err = e
            await asyncio.sleep(1.5 * (idx + 1))
    # Offline Windows SAPI5 fallback so video NEVER fails!
    print(f"WARNING: edge-tts failed ({last_err}), using Windows offline TTS for {wav_raw_path}")
    safe_txt = text.replace("'", "''")
    ps = (
        f"Add-Type -AssemblyName System.Speech; "
        f"$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
        f"$s.Rate = 1; $s.SetOutputToWaveFile('{wav_raw_path}'); "
        f"$s.Speak('{safe_txt}'); $s.Dispose()"
    )
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True)
    # Resample SAPI wav to SR mono
    tmp_rs = wav_raw_path + ".rs.wav"
    subprocess.run(
        [FFMPEG, "-y", "-i", wav_raw_path, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", tmp_rs],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True
    )
    os.replace(tmp_rs, wav_raw_path)

async def synth_all():
    meta = []
    for sc in SCENES:
        mp3 = os.path.join(TMP_DIR, f"{sc['id']}.mp3")
        raw_wav = os.path.join(TMP_DIR, f"{sc['id']}_raw.wav")
        await synth_clip(sc["narration"], mp3, raw_wav)
        await asyncio.sleep(0.6)
        with wave.open(raw_wav, "rb") as wf:
            pcm = wf.readframes(wf.getnframes())
            n_frames = wf.getnframes()
        dur = n_frames / float(SR)
        # Keep tight cinematic pacing (~2:57 exact, strictly under 3:00!)
        target = dur + 0.45
        pad_frames = max(0, int(round((target - dur) * SR)))
        lead = min(int(0.25 * SR), pad_frames // 2)
        tail = pad_frames - lead
        padded_pcm = (b"\x00\x00" * lead) + pcm + (b"\x00\x00" * tail)
        wav = os.path.join(TMP_DIR, f"{sc['id']}.wav")
        with wave.open(wav, "wb") as out_wf:
            out_wf.setnchannels(1)
            out_wf.setsampwidth(2)
            out_wf.setframerate(SR)
            out_wf.writeframes(padded_pcm)
        actual = (lead + n_frames + tail) / float(SR)
        meta.append((sc, wav, actual))
        print(f"TTS {sc['id']}: speech={dur:.2f}s -> scene={actual:.2f}s")
    return meta

def load_cover(path, w, h):
    im = Image.open(path).convert("RGB")
    iw, ih = im.size
    scale = min(w / iw, h / ih)
    nw, nh = int(iw * scale), int(ih * scale)
    r = im.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new("RGB", (w, h), (7, 11, 20))
    canvas.paste(r, ((w - nw) // 2, (h - nh) // 2))
    return canvas, scale, (w - nw) // 2, (h - nh) // 2

def draw_hud(draw, chapter, t_global, total_dur, caption, badge=None):
    # Top sleek translucent bar
    draw.rectangle((0, 0, W, 42), fill=(8, 12, 24))
    draw.line((0, 42, W, 42), fill=(34, 48, 76), width=1)
    # Progress bar along very top
    prog_w = int((t_global / max(1, total_dur)) * W)
    draw.rectangle((0, 0, prog_w, 4), fill=(34, 211, 238))
    draw.text((22, 12), "AGENTFORGE  ·  " + chapter, font=F_SM, fill=(226, 232, 240))
    m1, s1 = divmod(int(t_global), 60)
    m2, s2 = divmod(int(total_dur), 60)
    clock = f"{m1}:{s1:02d} / {m2}:{s2:02d}"
    draw.text((W - 118, 12), clock, font=F_SM, fill=(34, 211, 238))

    if badge:
        bw = min(660, int(draw.textbbox((0, 0), badge, font=F_SM)[2]) + 34)
        bx = (W - bw) // 2
        draw.rounded_rectangle((bx, 7, bx + bw, 35), radius=14, fill=(10, 22, 42), outline=(34, 211, 238), width=1)
        draw.text((bx + 17, 11), badge, font=F_SM, fill=(207, 250, 254))

    # Bottom burned-in caption pill
    draw.rounded_rectangle((46, H - 80, W - 46, H - 18), radius=16, fill=(6, 10, 20), outline=(56, 72, 104), width=2)
    bbox = draw.textbbox((0, 0), caption, font=F_CAP)
    tw = bbox[2] - bbox[0]
    tx = max(68, (W - tw) // 2)
    draw.text((tx, H - 64), caption, font=F_CAP, fill=(248, 250, 252))

def base_dark_slide():
    im = Image.new("RGB", (W, H), (7, 11, 20))
    d = ImageDraw.Draw(im)
    # Soft accent blocks
    d.ellipse((-120, -140, 480, 420), fill=(18, 24, 58))
    d.ellipse((860, 280, 1460, 860), fill=(8, 34, 52))
    im = im.filter(ImageFilter.GaussianBlur(radius=48))
    return im

def render_title_frame(p):
    im = base_dark_slide()
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((84, 130, 560, 168), radius=18, fill=(22, 30, 66), outline=(129, 140, 248), width=2)
    d.text((108, 139), "OPENVERSE '26 ROUND 2  ·  SCORE: 82/100", font=F_SM, fill=(199, 210, 254))
    d.text((84, 200), "AgentForge", font=get_font(76, True), fill=(255, 255, 255))
    d.text((84, 298), "Trust-Aware Multi-Agent System", font=get_font(34, True), fill=(34, 211, 238))
    d.text((84, 344), "for Automated Web App Generation", font=get_font(34, True), fill=(34, 211, 238))
    d.text((84, 418), "Team AgentForge SASTRA  ·  Rajsurya Rajavijayan", font=get_font(22, False), fill=(203, 213, 225))
    d.text((84, 452), "SASTRA University, Thanjavur  ·  Live Offline Prototype", font=get_font(19, False), fill=(148, 163, 184))
    # Right animated pipeline mini-stack
    labels = ["1. Planner", "2. GraphRAG", "3. Generator", "4–6. Verifiers x3", "Trust Gate ≥ 85"]
    cols = [(129, 140, 248), (34, 211, 238), (192, 132, 252), (16, 185, 129), (245, 158, 11)]
    for i, (lbl, col) in enumerate(zip(labels, cols)):
        active = int(p * len(labels) * 1.3) >= i
        y = 148 + i * 76
        fill = (20, 32, 58) if active else (13, 20, 36)
        out = col if active else (46, 60, 88)
        d.rounded_rectangle((830, y, 1160, y + 54), radius=14, fill=fill, outline=out, width=3 if active else 2)
        d.text((864, y + 15), lbl, font=get_font(21, True), fill=(255, 255, 255) if active else (148, 163, 184))
        if i < 4:
            d.line((995, y + 54, 995, y + 76), fill=col if active else (46, 60, 88), width=3)
    return im

def render_problem_frame(p):
    im = base_dark_slide()
    d = ImageDraw.Draw(im)
    d.text((84, 88), "THE REAL PROBLEM", font=F_SM, fill=(34, 211, 238))
    d.text((84, 118), "It Isn't Generation — It's Trust.", font=get_font(44, True), fill=(255, 255, 255))
    cards = [
        ("01", "Developers Are Costly", "Small shops, clinics & students need apps without 4–8 week budgets.", (244, 63, 94)),
        ("02", "AI Output Is Unchecked", "Generators ship broken HTML, inline XSS & missing form labels.", (245, 158, 11)),
        ("03", "No Proof Before Launch", "Without verification & traces, users cannot trust what ships.", (129, 140, 248))
    ]
    for i, (num, title, desc, col) in enumerate(cards):
        show = p >= i * 0.22
        cx = 84 + i * 384
        d.rounded_rectangle((cx, 230, cx + 348, 520), radius=18,
                            fill=(15, 24, 43) if show else (11, 16, 28),
                            outline=col if show else (40, 52, 76), width=3 if show else 1)
        d.text((cx + 28, 258), num, font=get_font(44, True), fill=col if show else (70, 82, 106))
        d.text((cx + 28, 330), title, font=get_font(23, True), fill=(255, 255, 255) if show else (100, 116, 139))
        # Wrap desc manually
        words = desc.split()
        lines, cur = [], ""
        for w in words:
            if len(cur + " " + w) > 28:
                lines.append(cur.strip()); cur = w
            else:
                cur += " " + w
        if cur: lines.append(cur.strip())
        for li, ln in enumerate(lines):
            d.text((cx + 28, 384 + li * 30), ln, font=get_font(19, False), fill=(203, 213, 225) if show else (71, 85, 105))
    return im

def render_outro_frame(p):
    im = base_dark_slide()
    d = ImageDraw.Draw(im)
    d.text((84, 150), "AGENTFORGE  ·  OPENVERSE '26 ROUND 2", font=F_SM, fill=(34, 211, 238))
    d.text((84, 194), "Thank You!", font=get_font(74, True), fill=(255, 255, 255))
    d.text((84, 294), "Trust-Aware AI for Students, Small Businesses & Startups", font=get_font(28, True), fill=(129, 140, 248))
    stats = [("6 Agents", "Specialized"), ("3 Passes", "Syntax·Sec·UX"), ("35 / 35", "Tests Pass"), ("12 / 12", "Evals 100%")]
    for i, (v, l) in enumerate(stats):
        bx = 84 + i * 282
        d.rounded_rectangle((bx, 384, bx + 256, 488), radius=14, fill=(16, 25, 44), outline=(34, 211, 238), width=2)
        d.text((bx + 26, 404), v, font=get_font(30, True), fill=(255, 255, 255))
        d.text((bx + 26, 446), l, font=get_font(16, False), fill=(148, 163, 184))
    d.text((84, 536), "Team AgentForge SASTRA  ·  Rajsurya Rajavijayan (SASTRA University, Thanjavur)", font=get_font(21, True), fill=(226, 232, 240))
    d.text((84, 572), "Built transparently with AI-assisted development (Antigravity / Gemini) · Zero API key · Offline ready", font=get_font(16, False), fill=(148, 163, 184))
    return im

async def main():
    meta = await synth_all()
    total_dur = sum(m[2] for m in meta)
    print(f"Total video duration: {total_dur:.2f}s ({int(total_dur//60)}:{int(total_dur%60):02d})")

    # Concatenate WAV audio track cleanly using built-in wave module
    full_wav = os.path.join(TMP_DIR, "full_narration.wav")
    with wave.open(full_wav, "wb") as out_wf:
        out_wf.setnchannels(1)
        out_wf.setsampwidth(2)
        out_wf.setframerate(SR)
        for _, wav, _ in meta:
            with wave.open(wav, "rb") as wf:
                out_wf.writeframes(wf.readframes(wf.getnframes()))

    # Pre-load screenshot canvases
    loaded = {}
    for sc, _, _ in meta:
        if sc["type"] == "image":
            p = os.path.join(SHOTS, sc["img"])
            loaded[sc["img"]] = load_cover(p, W, H - 122)  # Leave top 42px HUD & bottom 80px caption!
        elif sc["type"] == "gallery":
            for fn in sc["imgs"]:
                if fn not in loaded:
                    loaded[fn] = load_cover(os.path.join(SHOTS, fn), W, H - 122)

    # Stream raw RGB24 frames directly to ffmpeg
    cmd = [
        FFMPEG, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-",
        "-i", full_wav,
        "-c:v", "libx264", "-preset", "medium", "-crf", "23",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "128k",
        "-shortest",
        OUT_MP4
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

    t_global = 0.0
    for sc, _, dur in meta:
        n_frames = max(1, int(round(dur * FPS)))
        for fi in range(n_frames):
            p = fi / max(1, n_frames - 1)
            if sc["type"] == "title":
                frame = render_title_frame(p)
                draw_hud(ImageDraw.Draw(frame), sc["chapter"], t_global, total_dur, sc["caption"])
            elif sc["type"] == "problem":
                frame = render_problem_frame(p)
                draw_hud(ImageDraw.Draw(frame), sc["chapter"], t_global, total_dur, sc["caption"])
            elif sc["type"] == "outro":
                frame = render_outro_frame(p)
                draw_hud(ImageDraw.Draw(frame), sc["chapter"], t_global, total_dur, sc["caption"])
            elif sc["type"] == "image":
                base, scale, ox, oy = loaded[sc["img"]]
                # Gentle 3% Ken Burns zoom feel
                zoom = 1.0 + 0.025 * math.sin(p * math.pi)
                cw, ch = int(W / zoom), int((H - 122) / zoom)
                x0 = (W - cw) // 2
                y0 = ((H - 122) - ch) // 2
                cropped = base.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H - 122), Image.BILINEAR)
                frame = Image.new("RGB", (W, H), (7, 11, 20))
                frame.paste(cropped, (0, 42))
                d = ImageDraw.Draw(frame)
                # Pulsing highlight callout box on the real UI element!
                if "box" in sc and 0.12 <= p <= 0.92:
                    bx0, by0, bx1, by1 = sc["box"]
                    # Map source coords to canvas coords (ignoring tiny zoom for readability)
                    rx0 = int(ox + bx0 * scale)
                    ry0 = int(42 + oy + by0 * scale)
                    rx1 = int(ox + bx1 * scale)
                    ry1 = int(42 + oy + by1 * scale)
                    pulse_w = 3 + int(2 * abs(math.sin(t_global * 3.5)))
                    d.rounded_rectangle((rx0, ry0, rx1, ry1), radius=10, outline=(34, 211, 238), width=pulse_w)
                draw_hud(d, sc["chapter"], t_global, total_dur, sc["caption"], badge=sc.get("badge"))
            elif sc["type"] == "gallery":
                idx = min(len(sc["imgs"]) - 1, int(p * len(sc["imgs"])))
                base, _, _, _ = loaded[sc["imgs"][idx]]
                frame = Image.new("RGB", (W, H), (7, 11, 20))
                frame.paste(base, (0, 42))
                draw_hud(ImageDraw.Draw(frame), sc["chapter"], t_global, total_dur, sc["caption"], badge=sc["labels"][idx])
            proc.stdin.write(frame.tobytes())
            t_global += 1.0 / FPS

    proc.stdin.close()
    _, err = proc.communicate()
    if proc.returncode != 0:
        print("FFMPEG ERROR:", err.decode(errors="replace")[-1200:])
        raise SystemExit(1)
    print(f"Saved MP4: {OUT_MP4} ({os.path.getsize(OUT_MP4):,} bytes)")

asyncio.run(main())
