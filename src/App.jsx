import { useState, useEffect, useRef, useCallback } from "react";

/* ------------------------------------------------------------------ */
/* Constants                                                          */
/* ------------------------------------------------------------------ */

const MONO =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

const SCRAMBLE_CHARS =
  "!@#$%^&*()_+-=[]{}|;:,.<>?/~ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

const SECTION_IDS = ["hero", "work", "blog", "about", "reach"];

// Bayer 8x8 ordered dithering matrix (values 0..63)
const BAYER_8 = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
];

const PROJECTS = [
  {
    title: "SAiGE IDE",
    type: "internship product",
    tags: ["TypeScript", "Electron", "Node.js", "AWS"],
    link: true,
    desc: "Built a full IDE on Code OSS with custom activity bar, auth system, and AI chat powered by Amazon Bedrock. Includes a CLI with full-screen TUI.",
  },
  {
    title: "Vulnex",
    type: "dev",
    tags: ["Python", "React", "OpenAI", "Docker","Cyber Security"],
    link: true,
    desc: "AI-powered vulnerability scanner for LLM-generated code. Combines static analysis, AST parsing, and an LLM explainability layer grounded in CVE databases.",
  },
  {
    title: "Real-Time Code Editor",
    type: "dev",
    tags: ["React", "Node.js", "WebSocket", "Docker"],
    link: true,
    desc: "Browser-based collaborative IDE with sub-100ms latency, WebSocket sync, and Docker-containerized execution sandboxes.",
  },
  {
    title: "AI Adoption Analysis",
    type: "dev",
    tags: ["Python", "TensorFlow", "Pandas"],
    link: true,
    desc: "Time-series forecasting pipeline quantifying ChatGPT's impact on developer platforms. LSTM outperformed baselines by 18%.",
  },
  {
    title: "ForkThis",
    type: "design",
    tags: ["React", "Figma", "Adobe Fresco"],
    link: true,
    desc: "Designed and built the platform for VIT's flagship open-source workshop. Full branding, 3D mascot, landing page.",
  },
  {
    title: "Saafe – Frontend Developer",
    type: "internship product",
    tags: ["Figma", "React", "Tailwind"],
    link: true,
    desc: "Solo-designed two production fintech websites and all marketing assets for Global Fintech Fest 2025. Drove 40%+ increase in registrations.",
  },
  {
    title: "Health & Food Tracker",
    type: "design",
    tags: ["Figma", "React", "Framer Motion", "Python"],
    link: true,
    desc: "Full-stack AI health tracker with ML-based meal recommendations. Designed end-to-end in Figma with Framer Motion animations.",
  },
  {
    title: "Fermions Corps – ASI",
    type: "internship",
    tags: ["TypeScript", "Electron", "FastAPI", "AWS"],
    link: false,
    desc: "Contributed to a semiconductor platform surpassing the NVIDIA CVDP benchmark at 83% pass rate for RTL design and verification.",
  },
  {
    title: "Saafe (Fintech)",
    type: "internship",
    tags: ["React", "Tailwind", "CI/CD"],
    link: false,
    desc: "Sole developer on two production websites. Owned the full CI/CD pipeline from React frontend to cloud deployment.",
  },
  {
    title: "FinMitr (Fintech)",
    type: "internship",
    tags: ["React", "REST APIs", "Figma"],
    link: false,
    desc: "Pixel-perfect React components from Figma wireframes. Integrated REST APIs for auth and real-time transaction data.",
  },
  {
    title: "Interact (Student Based Startup)",
    type: "internship",
    tags: ["Figma","Adobe Fresco","Adobe Photoshop"],
    link: false,
    desc: "Student based startup where I helped design the entire dashboard and helped conduct VIT Vellore's biggest tech event called Yantra with over 500+ members onboarded on our platform.",
  },
  {
    title: "This portfolio lol",
    type: ["dev","design"],
    tags: ["Figma","Javascript","React Vite"],
    link: false,
    desc:"Building this was super fun, will be deploying it on my own domain soon with some more cool features. still trying to find a domain with my name that won't bankrupt me in the coming years :P",
  },
];

const FILTERS = ["all", "design", "dev", "internship","internship project"];

const TECH_STACK = [
  { label: "languages", items: "C++, Java, JavaScript, TypeScript, Python, SQL" },
  { label: "frontend", items: "React, Electron, Vite, Tailwind, Framer Motion" },
  {
    label: "backend",
    items: "Node.js, Express, FastAPI, WebSockets, PostgreSQL, MongoDB",
  },
  { label: "ml / data", items: "TensorFlow, Scikit-learn, Pandas, LSTM, ARIMA" },
  { label: "tools", items: "Git, Docker, Figma, AWS, VS Code Extension API" },
];

const BLOG = [
  {
    title: "why dithering is underrated in modern ui",
    date: "2026-06-10",
    preview:
      "exploring how old-school rendering tricks create warmth in digital interfaces",
  },
  {
    title: "my figma-to-code workflow (it's chaotic)",
    date: "2026-05-22",
    preview: "an honest look at how designs actually become components",
  },
  {
    title: "on being pretentious about your portfolio",
    date: "2026-04-15",
    preview: "yes, your font choice says something about you. own it.",
  },
];

const ARTISTS = [
  { n: "01", name: "Ryoji Ikeda", medium: "data art / audiovisual" },
  { n: "02", name: "Zach Lieberman", medium: "creative coding" },
  { n: "03", name: "Pink Floyd", medium: "music" },
  { n: "04", name: "Refik Anadol", medium: "AI art / installations" },
  { n: "05", name: "Nujabes", medium: "music / lo-fi jazz hop" },
];

const CONTACTS = [
  { label: "email", value: "ambujasharma1111@gmail.com", href: "mailto:ambujasharma1111@gmail.com" },
  { label: "github", value: "ambujasharmaa", href: "https://github.com/ambujasharmaa" },
  { label: "linkedin", value: "ambujasharma", href: "https://linkedin.com/in/ambujasharma" },
];

/* ------------------------------------------------------------------ */
/* Theme helper                                                       */
/* ------------------------------------------------------------------ */

function useTheme(dark) {
  const accentParts = dark
    ? { h: 330, s: 90, l: 65 }
    : { h: 220, s: 80, l: 58 };
  return {
    accent: `hsl(${accentParts.h}, ${accentParts.s}%, ${accentParts.l}%)`,
    accentParts,
    accentSoft: dark
      ? `hsla(330, 90%, 65%, 0.3)`
      : `hsla(220, 80%, 58%, 0.3)`,
    bg: dark ? "#000000" : "#fafafa",
    text: dark ? "#ffffff" : "#111111",
    muted: dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)",
    bright: dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)",
    cardBg: dark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
    cardBorder: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
    cardHover: dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
    subtleBg: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
    navBg: dark ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.8)",
    navBorder: dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
    gradient: dark
      ? `radial-gradient(ellipse at 55% 20%, hsla(330,80%,35%,0.35) 0%, transparent 50%),
         radial-gradient(ellipse at 30% 40%, hsla(330,70%,25%,0.2) 0%, transparent 40%),
         radial-gradient(ellipse at 75% 15%, hsla(330,80%,30%,0.15) 0%, transparent 35%)`
      : `radial-gradient(ellipse at 55% 20%, hsla(220,80%,55%,0.35) 0%, transparent 50%),
         radial-gradient(ellipse at 30% 40%, hsla(220,70%,50%,0.25) 0%, transparent 40%),
         radial-gradient(ellipse at 75% 15%, hsla(220,80%,55%,0.2) 0%, transparent 35%)`,
  };
}

/* ------------------------------------------------------------------ */
/* Reveal — scroll-triggered fade-up                                  */
/* ------------------------------------------------------------------ */

function Reveal({ children, delay = 0, className = "", style = {}, as: Tag = "div" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(30px)",
        transition: `opacity 0.6s ease-out ${delay}ms, transform 0.6s ease-out ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Scramble — decode-in text effect (runs once on mount)              */
/* ------------------------------------------------------------------ */

function randChar() {
  return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
}

function Scramble({ text, startDelay = 0, className = "", style = {}, onComplete }) {
  const [out, setOut] = useState(() => text.split("").map(() => randChar()));

  useEffect(() => {
    const chars = text.split("");
    const current = chars.map(() => randChar());
    setOut([...current]);
    let completed = 0;
    const timers = [];

    chars.forEach((ch, i) => {
      const begin = startDelay + i * 80;
      const maxCycles = 4 + Math.floor(Math.random() * 3); // 4-6
      let cycles = 0;
      const startTimer = setTimeout(() => {
        const iv = setInterval(() => {
          cycles += 1;
          current[i] = cycles >= maxCycles ? ch : randChar();
          setOut((prev) => {
            const next = [...prev];
            next[i] = current[i];
            return next;
          });
          if (cycles >= maxCycles) {
            clearInterval(iv);
            completed += 1;
            if (completed === chars.length && onComplete) onComplete();
          }
        }, 30);
        timers.push(iv);
      }, begin);
      timers.push(startTimer);
    });

    return () => {
      timers.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span className={className} style={style}>
      {out.join("")}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Dither canvas — mouse-reactive Bayer dithering                     */
/* ------------------------------------------------------------------ */

function DitherCanvas({ accentParts }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const visibleRef = useRef(true);
  const rafRef = useRef(0);
  const accentRef = useRef(accentParts);
  accentRef.current = accentParts;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = canvas.width = Math.floor(rect.width);
      h = canvas.height = Math.floor(rect.height);
    };
    resize();

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };

    const px = 4;
    const dot = 3;

    const render = (time) => {
      const t = time * 0.001;
      const { h: ah, s: as, l: al } = accentRef.current;
      const mouse = mouseRef.current;
      ctx.clearRect(0, 0, w, h);

      const cols = Math.ceil(w / px);
      const rows = Math.ceil(h / px);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const threshold = (BAYER_8[(y & 7) * 8 + (x & 7)] + 0.5) / 64;

          // Slowly undulating base pattern — kept sparse.
          let v =
            0.5 +
            0.5 *
              Math.sin(x * 0.09 + t * 0.8) *
              Math.cos(y * 0.09 - t * 0.6 + Math.sin(t * 0.3));
          v *= 0.34;

          // Mouse-following radial glow.
          const dx = x * px - mouse.x;
          const dy = y * px - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const glow = Math.max(0, 1 - dist / 240);
          v += glow * glow * 0.7;

          if (v > threshold) {
            const alpha = Math.min(1, 0.25 + v * 0.6);
            ctx.fillStyle = `hsla(${ah}, ${as}%, ${al}%, ${alpha})`;
            ctx.fillRect(x * px, y * px, dot, dot);
          }
        }
      }
      rafRef.current = requestAnimationFrame(render);
    };

    // Pause loop when hero scrolls out of view.
    const io = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = visibleRef.current;
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting && !wasVisible) {
          rafRef.current = requestAnimationFrame(render);
        } else if (!entry.isIntersecting) {
          cancelAnimationFrame(rafRef.current);
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseout", onLeave, { passive: true });
    rafRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafRef.current);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseout", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      style={{
        opacity: 0.35,
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 15%, black 70%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 15%, black 70%, transparent 100%)",
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Icons                                                              */
/* ------------------------------------------------------------------ */

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function ArrowIcon({ color }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Navbar                                                             */
/* ------------------------------------------------------------------ */

const NAV_LINKS = [
  { label: "work", id: "work" },
  { label: "blog", id: "blog" },
  { label: "about me", id: "about" },
  { label: "reach", id: "reach" },
];

function Navbar({ theme, dark, setDark, hidden, active, onNav }) {
  return (
    <nav
      className="fixed top-4 left-1/2 z-50"
      style={{
        transform: `translateX(-50%) translateY(${hidden ? "-150%" : "0"})`,
        transition: "transform 0.4s ease",
      }}
    >
      <div
        className="flex items-center gap-1 rounded-full px-2 py-1.5"
        style={{
          background: theme.navBg,
          border: `1px solid ${theme.navBorder}`,
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
      >
        {NAV_LINKS.map((link) => {
          const isActive = active === link.id;
          return (
            <button
              key={link.id}
              onClick={() => onNav(link.id)}
              className="rounded-full px-3 py-1 text-[11px] transition-all duration-200"
              style={{
                background: isActive ? theme.accent : "transparent",
                color: isActive ? "#000000" : theme.muted,
                fontWeight: isActive ? 700 : 400,
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.color = theme.text;
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.color = theme.muted;
              }}
            >
              {link.label}
            </button>
          );
        })}

        <span
          className="mx-1 h-4 w-px"
          style={{ background: theme.navBorder }}
        />

        <button
          onClick={() => setDark((d) => !d)}
          aria-label="toggle theme"
          className="flex h-7 w-7 items-center justify-center rounded-full transition-colors"
          style={{ color: theme.muted }}
          onMouseEnter={(e) => (e.currentTarget.style.color = theme.accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = theme.muted)}
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Reusable section header                                            */
/* ------------------------------------------------------------------ */

function SectionHeader({ theme, title, subtitle }) {
  return (
    <>
      <Reveal>
        <div
          className="text-[10px] font-bold uppercase tracking-[0.4em]"
          style={{ color: theme.accent }}
        >
          {`> ${title}`}
        </div>
      </Reveal>
      {subtitle && (
        <Reveal delay={100}>
          <p className="mt-3 text-sm" style={{ color: theme.muted }}>
            {subtitle}
          </p>
        </Reveal>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Project card                                                       */
/* ------------------------------------------------------------------ */

function ProjectCard({ theme, project, delay }) {
  const [hover, setHover] = useState(false);
  return (
    <Reveal delay={delay}>
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="h-full cursor-pointer rounded-2xl p-5 transition-all duration-300"
        style={{
          background: hover ? theme.cardHover : theme.cardBg,
          border: `1px solid ${hover ? theme.accentSoft : theme.cardBorder}`,
          transform: hover ? "translateY(-2px)" : "translateY(0)",
        }}
      >
        <div className="mb-3 flex items-start justify-between">
          <span
            className="text-[10px] font-bold uppercase tracking-[0.2em]"
            style={{ color: theme.accent }}
          >
            {project.type}
          </span>
          {project.link && <ArrowIcon color={theme.muted} />}
        </div>
        <h3 className="text-base font-bold" style={{ color: theme.text }}>
          {project.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: theme.muted }}>
          {project.desc}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full px-2.5 py-0.5 text-[10px]"
              style={{ background: theme.subtleBg, color: theme.bright }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                           */
/* ------------------------------------------------------------------ */

function WorkSection({ theme }) {
  const [filter, setFilter] = useState("all");
  const filtered =
    filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.type === filter);

  return (
    <section id="work" className="relative z-10 px-6 pt-40 pb-32 md:px-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          theme={theme}
          title="work"
          subtitle="projects, designs, and internships"
        />

        {/* Filters */}
        <Reveal delay={200}>
          <div className="mt-10 flex flex-wrap items-center gap-2">
            <span className="text-[10px]" style={{ color: theme.muted }}>
              --filter
            </span>
            {FILTERS.map((f) => {
              const isActive = filter === f;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="rounded-full px-3 py-1 text-[11px] transition-all duration-200"
                  style={{
                    background: isActive ? theme.accent : theme.subtleBg,
                    color: isActive ? "#000000" : theme.muted,
                    fontWeight: isActive ? 700 : 400,
                  }}
                >
                  {`[${f}]`}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Grid */}
        <div key={filter} className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((project, i) => (
            <ProjectCard
              key={project.title}
              theme={theme}
              project={project}
              delay={Math.min(i, 3) * 100}
            />
          ))}
        </div>

        {/* Tech stack */}
        <div
          className="mt-20 border-t pt-16"
          style={{ borderColor: theme.cardBorder }}
        >
          <SectionHeader theme={theme} title="tech stack" />
          <div className="mt-8 flex flex-col gap-4">
            {TECH_STACK.map((row, i) => (
              <Reveal key={row.label} delay={Math.min(i, 4) * 80}>
                <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-4">
                  <span
                    className="w-24 shrink-0 text-[10px] font-bold uppercase tracking-[0.15em]"
                    style={{ color: theme.accent }}
                  >
                    {row.label}
                  </span>
                  <span className="text-sm" style={{ color: theme.bright }}>
                    {row.items}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function BlogSection({ theme }) {
  return (
    <section id="blog" className="relative z-10 px-6 pt-40 pb-32 md:px-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeader theme={theme} title="blog" subtitle="--recent --limit 3" />
        <div className="mt-10">
          {BLOG.map((post, i) => (
            <Reveal key={post.title} delay={i * 150}>
              <BlogRow theme={theme} post={post} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function BlogRow({ theme, post }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="cursor-pointer border-b py-5"
      style={{ borderColor: theme.cardBorder }}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3
          className="text-sm font-bold transition-colors duration-200"
          style={{ color: hover ? theme.accent : theme.text }}
        >
          {post.title}
        </h3>
        <span
          className="shrink-0 text-[10px]"
          style={{ color: theme.muted, fontVariantNumeric: "tabular-nums" }}
        >
          {post.date}
        </span>
      </div>
      <p className="mt-2 text-xs" style={{ color: theme.muted }}>
        {post.preview}
      </p>
    </div>
  );
}

function AboutSection({ theme }) {
  return (
    <section id="about" className="relative z-10 px-6 pt-40 pb-32 md:px-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeader theme={theme} title="about me" />
        <div className="mt-10 grid grid-cols-1 gap-16 md:grid-cols-2">
          {/* Bio */}
          <Reveal>
            <div
              className="flex flex-col gap-6 text-sm"
              style={{ color: theme.bright, lineHeight: 1.8 }}
            >
              <p>
                i'm ambuja — a developer and designer who's very into visual novel video games and also trying to make a name of herself.
                currently pursuing CSE at VIT Vellore,
                interning at places where i get to build things that make a big difference in the current tech world,
                and always designing on the side because i can't help myself.
              </p>
              <p>
                i believe good software should feel as intentional as good art. 
                your code should be as clean and creative as one's art.
                my work sits at the intersection of engineering and design —
                building IDEs, making cli's, shipping fintech products, and obsessing over
                every pixel in between. 
                and always trying to fit dsa somewhere (even here :p)
              </p>
            </div>
          </Reveal>

          {/* Fav artists */}
          <Reveal delay={200}>
            <div>
              <p
                className="mb-6 text-[10px] uppercase tracking-[0.3em]"
                style={{ color: theme.muted }}
              >
                people whose work i admire
              </p>
              <div className="flex flex-col gap-4">
                {ARTISTS.map((artist, i) => (
                  <Reveal key={artist.name} delay={Math.min(i, 4) * 80}>
                    <ArtistRow theme={theme} artist={artist} />
                  </Reveal>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ArtistRow({ theme, artist }) {
  const [hover, setHover] = useState(false);
  return (
    <div className="flex items-baseline gap-3">
      <span
        className="w-5 shrink-0 text-[10px]"
        style={{ color: theme.muted, fontVariantNumeric: "tabular-nums" }}
      >
        {artist.n}
      </span>
      <span
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="cursor-default text-sm font-bold transition-colors duration-200"
        style={{ color: hover ? theme.accent : theme.text }}
      >
        {artist.name}
      </span>
      <span className="text-[10px]" style={{ color: theme.muted }}>
        {` — ${artist.medium}`}
      </span>
    </div>
  );
}

function ReachSection({ theme }) {
  return (
    <section id="reach" className="relative z-10 px-6 pt-40 pb-32 md:px-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeader theme={theme} title="reach" />

        <Reveal delay={100}>
          <h2
            className="mt-8 text-4xl font-bold tracking-tight md:text-6xl"
            style={{ color: theme.text }}
          >
            let's talk.
          </h2>
        </Reveal>

        <Reveal delay={200}>
          <p
            className="mt-6 max-w-md text-sm leading-relaxed"
            style={{ color: theme.muted }}
          >
            got a project, a question, an opportunity, or just want to talk about the world's current socio-economic and political state? i'm
            in.
          </p>
        </Reveal>

        <Reveal delay={300}>
          <div className="mt-12 flex flex-wrap gap-8">
            {CONTACTS.map((c) => (
              <ContactLink key={c.label} theme={theme} contact={c} />
            ))}
          </div>
        </Reveal>

        {/* Footer */}
        <Reveal delay={200}>
          <footer
            className="mt-32 flex items-center justify-between border-t pt-6"
            style={{ borderColor: theme.cardBorder }}
          >
            <span className="text-[10px]" style={{ color: theme.muted }}>
              ambuja sharma © 2026
            </span>
            <span className="text-[10px]" style={{ color: theme.muted }}>
              built with taste
            </span>
          </footer>
        </Reveal>
      </div>
    </section>
  );
}

function ContactLink({ theme, contact }) {
  const [hover, setHover] = useState(false);
  return (
    <a
      href={contact.href}
      target={contact.href.startsWith("http") ? "_blank" : undefined}
      rel="noreferrer"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="flex flex-col gap-1"
    >
      <span
        className="text-[10px] uppercase tracking-[0.2em]"
        style={{ color: theme.accent }}
      >
        {contact.label}
      </span>
      <span
        className="text-sm transition-colors duration-200"
        style={{
          color: hover ? theme.accent : theme.text,
          textDecoration: hover ? "underline" : "none",
          textUnderlineOffset: "4px",
        }}
      >
        {contact.value}
      </span>
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */

function Hero({ theme }) {
  const [nameDone, setNameDone] = useState(false);

  const fadeStyle = (extraDelay = 0) => ({
    opacity: nameDone ? 1 : 0,
    transform: nameDone ? "translateY(0)" : "translateY(10px)",
    transition: `opacity 0.6s ease-out ${200 + extraDelay}ms, transform 0.6s ease-out ${
      200 + extraDelay
    }ms`,
  });

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden">
      <DitherCanvas accentParts={theme.accentParts} />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <div
          className="mb-8 text-[10px] uppercase tracking-[0.4em]"
          style={{ color: theme.muted, ...fadeStyle(0) }}
        >
          portfolio / 2026
        </div>

        <h1
          className="text-6xl font-bold md:text-[8rem]"
          style={{
            color: theme.text,
            letterSpacing: "-0.04em",
            lineHeight: 0.85,
          }}
        >
          <Scramble text="AMBUJA" startDelay={0} />
          <br />
          <Scramble
            text="SHARMA"
            startDelay={480}
            onComplete={() => setNameDone(true)}
          />
        </h1>

        <p
          className="mt-8 max-w-sm text-sm"
          style={{ color: theme.muted, ...fadeStyle(0) }}
        >
          developer · designer · cement
        </p>

        <div
          className="mt-20 flex flex-col items-center gap-3"
          style={fadeStyle(100)}
        >
          <span
            className="text-[10px] tracking-[0.3em]"
            style={{ color: theme.muted }}
          >
            scroll
          </span>
          <span
            className="h-10 w-px"
            style={{ background: theme.accent, opacity: 0.4 }}
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  const [dark, setDark] = useState(true);
  const theme = useTheme(dark);

  const [glow, setGlow] = useState(1);
  const [navHidden, setNavHidden] = useState(false);
  const [active, setActive] = useState("hero");

  useEffect(() => {
    let ticking = false;
    let lastTop = window.scrollY || 0;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const doc = document.documentElement;
        const top = window.scrollY || doc.scrollTop;
        const max = doc.scrollHeight - doc.clientHeight;
        const progress = max > 0 ? top / max : 0;
        setGlow(Math.max(0, 1 - progress * 2.2));

        // Hide on scroll down, show on scroll up.
        if (top > lastTop && top > 80) setNavHidden(true);
        else setNavHidden(false);
        lastTop = top;

        // Active section: last whose top <= 180.
        let current = "hero";
        for (const id of SECTION_IDS) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= 180) current = id;
        }
        setActive(current);

        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div
      style={{
        background: theme.bg,
        color: theme.text,
        fontFamily: MONO,
        minHeight: "100vh",
        overflowX: "hidden",
        transition: "background 0.4s ease, color 0.4s ease",
      }}
    >
      {/* Fixed gradient glow */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          backgroundImage: theme.gradient,
          opacity: dark ? glow : 0,
          transition: "opacity 0.5s ease",
        }}
      />

      <Navbar
        theme={theme}
        dark={dark}
        setDark={setDark}
        hidden={navHidden}
        active={active}
        onNav={handleNav}
      />

      <main className="relative">
        <Hero theme={theme} />
        <WorkSection theme={theme} />
        <BlogSection theme={theme} />
        <AboutSection theme={theme} />
        <ReachSection theme={theme} />
      </main>
    </div>
  );
}
