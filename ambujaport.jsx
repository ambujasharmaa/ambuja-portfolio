import { useState, useEffect, useRef } from "react";

const PINK = { h: 330, s: 90, l: 65 };
const BLUE = { h: 220, s: 80, l: 58 };

// --- Dithering Canvas (Hero) ---
function DitheringCanvas({ isDark }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const animRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const pxSize = 4;
    const bayer8 = [
      [0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],
      [12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
      [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],
      [15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21],
    ];
    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      canvas.width = p.offsetWidth;
      canvas.height = p.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouseRef.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };
    canvas.addEventListener("mousemove", onMove);
    const draw = () => {
      timeRef.current += 0.006;
      const t = timeRef.current;
      const w = canvas.width, h = canvas.height;
      const mx = mouseRef.current.x, my = mouseRef.current.y;
      const ac = isDark ? PINK : BLUE;
      ctx.clearRect(0, 0, w, h);
      for (let x = 0; x < w; x += pxSize) {
        for (let y = 0; y < h; y += pxSize) {
          const nx = x / w, ny = y / h;
          const dx = nx - mx, dy = ny - my;
          const md = Math.sqrt(dx * dx + dy * dy);
          const mi = Math.max(0, 1 - md / 0.35);
          const w1 = Math.sin(nx * 5 + t) * Math.cos(ny * 3.5 + t * 0.6) * 0.5 + 0.5;
          const w2 = Math.sin(nx * 2.5 - t * 0.4 + ny * 4) * 0.5 + 0.5;
          const w3 = Math.cos(md * 10 - t * 2.5) * mi;
          let intensity = w1 * 0.3 + w2 * 0.25 + w3 * 0.55;
          intensity = Math.max(0, Math.min(1, intensity));
          const bx = (Math.floor(x / pxSize)) % 8;
          const by = (Math.floor(y / pxSize)) % 8;
          const threshold = bayer8[by][bx] / 64;
          if (intensity > threshold * 0.65) {
            const alpha = Math.min(0.85, intensity * 0.7 + mi * 0.3);
            const l = Math.min(85, ac.l + mi * 15);
            ctx.fillStyle = `hsla(${ac.h},${ac.s}%,${l}%,${alpha})`;
            ctx.fillRect(x, y, pxSize, pxSize);
          }
        }
      }
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(animRef.current);
    };
  }, [isDark]);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}



// --- Project Card ---
function ProjectCard({ project, isDark }) {
  const [hovered, setHovered] = useState(false);
  const accent = isDark ? "text-pink-400" : "text-blue-500";
  const cardBase = isDark ? "bg-white/[0.03] border-white/[0.06]" : "bg-black/[0.02] border-black/[0.06]";
  const cardHover = isDark ? "bg-white/[0.07]" : "bg-black/[0.05]";

  return (
    <div
      className={`border rounded-lg p-5 transition-all duration-300 cursor-pointer font-mono ${cardBase} ${hovered ? cardHover : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`text-[10px] uppercase tracking-[0.2em] ${accent} font-bold`}>{project.type}</span>
        {project.link && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={isDark ? "text-white/20" : "text-black/20"}>
            <path d="M7 17L17 7M17 7H7M17 7V17" />
          </svg>
        )}
      </div>
      <h3 className={`text-base font-bold mb-2 ${isDark ? "text-white" : "text-black"}`}>{project.title}</h3>
      <p className={`text-sm mb-4 leading-relaxed ${isDark ? "text-white/50" : "text-black/50"}`}>{project.desc}</p>
      <div className="flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <span key={tag} className={`text-[10px] px-2 py-0.5 rounded-full ${isDark ? "bg-white/[0.06] text-white/50" : "bg-black/[0.06] text-black/50"}`}>{tag}</span>
        ))}
      </div>
    </div>
  );
}

// --- Data ---
const PROJECTS = [
  { title: "SAiGE IDE", desc: "Built a full IDE on Code OSS with custom activity bar, auth system, and AI chat powered by Amazon Bedrock. Includes a CLI with full-screen TUI.", type: "dev", tags: ["TypeScript", "Electron", "Node.js", "AWS"], link: true },
  { title: "VibeCheck", desc: "AI-powered vulnerability scanner for LLM-generated code. Combines static analysis, AST parsing, and an LLM explainability layer grounded in CVE databases.", type: "dev", tags: ["Python", "React", "OpenAI", "Docker"], link: true },
  { title: "Real-Time Code Editor", desc: "Browser-based collaborative IDE with sub-100ms latency, WebSocket sync, and Docker-containerized execution sandboxes.", type: "dev", tags: ["React", "Node.js", "WebSocket", "Docker"], link: true },
  { title: "AI Adoption Analysis", desc: "Time-series forecasting pipeline quantifying ChatGPT's impact on developer platforms. LSTM outperformed baselines by 18%.", type: "dev", tags: ["Python", "TensorFlow", "Pandas"], link: true },
  { title: "ForkThis", desc: "Designed and built the platform for VIT's flagship open-source workshop. Full branding, 3D mascot, landing page.", type: "design", tags: ["React", "Figma", "Adobe Fresco"], link: true },
  { title: "Saafe – UI/UX", desc: "Solo-designed two production fintech websites and all marketing assets for Global Fintech Fest 2025. Drove 40%+ increase in registrations.", type: "design", tags: ["Figma", "React", "Tailwind"], link: true },
  { title: "Health & Food Tracker", desc: "Full-stack AI health tracker with ML-based meal recommendations. Designed end-to-end in Figma with Framer Motion animations.", type: "design", tags: ["Figma", "React", "Framer Motion", "Python"], link: true },
  { title: "Fermions Corps – ASI", desc: "Contributed to a semiconductor platform surpassing the NVIDIA CVDP benchmark at 83% pass rate for RTL design and verification.", type: "internship", tags: ["TypeScript", "Electron", "FastAPI", "AWS"], link: false },
  { title: "Saafe (Fintech)", desc: "Sole developer on two production websites. Owned the full CI/CD pipeline from React frontend to cloud deployment.", type: "internship", tags: ["React", "Tailwind", "CI/CD"], link: false },
  { title: "FinMitr (Fintech)", desc: "Pixel-perfect React components from Figma wireframes. Integrated REST APIs for auth and real-time transaction data.", type: "internship", tags: ["React", "REST APIs", "Figma"], link: false },
];

const BLOGS = [
  { title: "why dithering is underrated in modern ui", date: "2026-06-10", preview: "exploring how old-school rendering tricks create warmth in digital interfaces" },
  { title: "my figma-to-code workflow (it's chaotic)", date: "2026-05-22", preview: "an honest look at how designs actually become components" },
  { title: "on being pretentious about your portfolio", date: "2026-04-15", preview: "yes, your font choice says something about you. own it." },
];

const ARTISTS = [
  { name: "Ryoji Ikeda", medium: "data art / audiovisual" },
  { name: "Zach Lieberman", medium: "creative coding" },
  { name: "Sagmeister & Walsh", medium: "graphic design" },
  { name: "Refik Anadol", medium: "AI art / installations" },
  { name: "Nujabes", medium: "music / lo-fi jazz hop" },
];

const SKILLS = [
  { category: "languages", items: "C++, Java, JavaScript, TypeScript, Python, SQL" },
  { category: "frontend", items: "React, Electron, Vite, Tailwind, Framer Motion" },
  { category: "backend", items: "Node.js, Express, FastAPI, WebSockets, PostgreSQL, MongoDB" },
  { category: "ml / data", items: "TensorFlow, Scikit-learn, Pandas, LSTM, ARIMA" },
  { category: "tools", items: "Git, Docker, Figma, AWS, VS Code Extension API" },
];

// --- Main ---
export default function AmbujaPortfolio() {
  const [isDark, setIsDark] = useState(true);
  const [filter, setFilter] = useState("all");
  const [activeNav, setActiveNav] = useState("hero");
  const [gradientOpacity, setGradientOpacity] = useState(1);
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const top = el.scrollTop;
      const workSection = document.getElementById("work");
      let opacity = 1;

      if (workSection) {
        const workBottom = workSection.offsetTop + workSection.offsetHeight;
        const fadeDistance = 220;
        const offset = top - workBottom;
        opacity = offset <= 0 ? 1 : Math.max(0, 1 - offset / fadeDistance);
      } else {
        const max = el.scrollHeight - el.clientHeight;
        const progress = max > 0 ? top / max : 0;
        opacity = Math.max(0, 1 - progress * 0.4);
      }

      setGradientOpacity(opacity);

      const ids = ["hero", "work", "blog", "about", "reach"];
      for (const id of ids) {
        const sec = document.getElementById(id);
        if (sec) {
          const r = sec.getBoundingClientRect();
          if (r.top <= 180) setActiveNav(id);
        }
      }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const bg = isDark ? "#000000" : "#fafafa";
  const text = isDark ? "#ffffff" : "#111111";
  const accentClass = isDark ? "text-pink-400" : "text-blue-500";
  const accentBgClass = isDark ? "bg-pink-400" : "bg-blue-500";
  const mutedClass = isDark ? "text-white/40" : "text-black/40";
  const borderClass = isDark ? "border-white/[0.08]" : "border-black/[0.08]";

  const filtered = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.type === filter);

  const navItems = [
    { label: "work", id: "work" },
    { label: "blog", id: "blog" },
    { label: "about me", id: "about" },
    { label: "reach", id: "reach" },
  ];

  return (
    <div className="h-screen w-full font-mono overflow-hidden relative" style={{ backgroundColor: bg, color: text }}>
      {/* Navbar */}
      <nav className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-0.5 px-1.5 py-1.5 rounded-full border backdrop-blur-2xl ${isDark ? "bg-black/70 border-white/10" : "bg-white/80 border-black/10"}`}>
        {navItems.map((item) => (
          <button key={item.id} onClick={() => goTo(item.id)}
            className={`px-4 py-1.5 rounded-full text-xs transition-all duration-300 whitespace-nowrap ${activeNav === item.id ? `${accentBgClass} text-black font-bold` : `${mutedClass} hover:opacity-80`}`}>
            {item.label}
          </button>
        ))}
        <div className={`w-px h-4 mx-1 ${isDark ? "bg-white/15" : "bg-black/15"}`} />
        <button onClick={() => setIsDark(!isDark)} className={`p-2 rounded-full transition-colors ${isDark ? "hover:bg-white/10 text-white" : "hover:bg-black/10 text-black"}`}>
          {isDark ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          )}
        </button>
      </nav>

      {/* Scroll Container */}
      <div ref={scrollRef} className="h-full overflow-y-auto scroll-smooth relative">

        {/* Global gradient glow — fades out as you scroll towards the end */}
        <div className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-150" style={{
          opacity: gradientOpacity,
          background: isDark
            ? `radial-gradient(ellipse at 55% 20%, hsla(330,80%,35%,0.35) 0%, transparent 50%),
               radial-gradient(ellipse at 30% 40%, hsla(330,70%,25%,0.2) 0%, transparent 40%),
               radial-gradient(ellipse at 75% 15%, hsla(330,80%,30%,0.15) 0%, transparent 35%),
               linear-gradient(to bottom, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)`
            : `radial-gradient(ellipse at 55% 20%, hsla(220,80%,55%,0.35) 0%, transparent 50%),
               radial-gradient(ellipse at 30% 40%, hsla(220,70%,50%,0.25) 0%, transparent 40%),
               radial-gradient(ellipse at 75% 15%, hsla(220,80%,55%,0.2) 0%, transparent 35%),
               linear-gradient(to bottom, rgba(255,255,255,0) 45%, rgba(0,0,0,0.65) 100%)`,
        }} />

        {/* ====== HERO ====== */}
        <section id="hero" className="h-screen relative flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 opacity-35" style={{
            maskImage: "linear-gradient(to bottom, transparent 0%, black 15%, black 70%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 15%, black 70%, transparent 100%)",
          }}>
            <DitheringCanvas isDark={isDark} />
          </div>
          <div className="relative z-10 text-center px-6">
            <p className={`text-[10px] tracking-[0.4em] uppercase mb-8 ${mutedClass}`}>portfolio / 2026</p>
            <h1 className="text-6xl md:text-[8rem] font-bold tracking-[-0.04em] leading-[0.85]">AMBUJA</h1>
            <h1 className="text-6xl md:text-[8rem] font-bold tracking-[-0.04em] leading-[0.85] mb-6">SHARMA</h1>
            <p className={`text-sm ${mutedClass} max-w-sm mx-auto leading-relaxed`}>developer · designer · person with opinions</p>
            <div className={`mt-20 flex flex-col items-center gap-2 ${mutedClass}`}>
              <span className="text-[10px] tracking-[0.3em]">scroll</span>
              <div className={`w-px h-10 ${accentBgClass} opacity-40`} />
            </div>
          </div>
        </section>

        {/* ====== WORK ====== */}
        <section id="work" className="relative z-10 px-6 md:px-24 pt-40 pb-32">
          <div className="max-w-5xl mx-auto">
            <h2 className={`text-[10px] tracking-[0.4em] uppercase mb-2 ${accentClass}`}>&gt; work</h2>
            <p className={`text-[10px] mb-10 ${mutedClass}`}>projects, designs, and internships</p>
            <div className="flex flex-wrap gap-2 mb-10 text-[11px]">
              <span className={`${mutedClass} mr-1`}>--filter</span>
              {["all", "design", "dev", "internship"].map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full transition-all duration-200 ${filter === f ? `${accentBgClass} text-black font-bold` : `${isDark ? "bg-white/[0.05] text-white/40 hover:bg-white/[0.08]" : "bg-black/[0.04] text-black/40 hover:bg-black/[0.07]"}`}`}>
                  [{f}]
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filtered.map((p) => <ProjectCard key={p.title} project={p} isDark={isDark} />)}
            </div>
            <div className={`mt-16 pt-10 border-t ${borderClass}`}>
              <h3 className={`text-[10px] tracking-[0.4em] uppercase mb-6 ${accentClass}`}>&gt; tech stack</h3>
              <div className="space-y-3">
                {SKILLS.map((s) => (
                  <div key={s.category} className="flex flex-col md:flex-row md:items-baseline gap-1 md:gap-4">
                    <span className={`text-[10px] uppercase tracking-[0.15em] w-24 shrink-0 ${accentClass}`}>{s.category}</span>
                    <span className={`text-sm ${isDark ? "text-white/60" : "text-black/60"}`}>{s.items}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ====== BLOG ====== */}
        <section id="blog" className="relative z-10 px-6 md:px-24 pt-40 pb-32">
          <div className="max-w-5xl mx-auto">
            <h2 className={`text-[10px] tracking-[0.4em] uppercase mb-2 ${accentClass}`}>&gt; blog</h2>
            <p className={`text-[10px] mb-10 ${mutedClass}`}>--recent --limit 3</p>
            <div className="space-y-0">
              {BLOGS.map((post, i) => (
                <div key={i} className={`group cursor-pointer border-b py-6 transition-all ${borderClass}`}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <h3 className={`text-sm font-bold transition-colors ${isDark ? "group-hover:text-pink-400" : "group-hover:text-blue-500"}`}>{post.title}</h3>
                    <span className={`text-[10px] ${mutedClass} ml-4 shrink-0 tabular-nums`}>{post.date}</span>
                  </div>
                  <p className={`text-xs ${mutedClass}`}>{post.preview}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ====== ABOUT ME ====== */}
        <section id="about" className="relative z-10 px-6 md:px-24 pt-40 pb-32">
          <div className="max-w-5xl mx-auto">
            <h2 className={`text-[10px] tracking-[0.4em] uppercase mb-10 ${accentClass}`}>&gt; about me</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
              <div>
                <p className={`text-sm leading-[1.8] mb-5 ${isDark ? "text-white/70" : "text-black/70"}`}>
                  i'm ambuja — a developer and designer who cares way too much about the details.
                  currently pursuing CS at VIT Vellore, interning at places where i get to build things
                  from scratch, and always designing on the side because i can't help myself.
                </p>
                <p className={`text-sm leading-[1.8] ${isDark ? "text-white/70" : "text-black/70"}`}>
                  i believe good software should feel as intentional as good art. my work sits at the
                  intersection of engineering and design — building IDEs, shipping fintech products,
                  and obsessing over every pixel in between.
                </p>
              </div>
              <div>
                <h3 className={`text-[10px] tracking-[0.3em] uppercase mb-6 ${mutedClass}`}>people whose work i admire</h3>
                <div className="space-y-3">
                  {ARTISTS.map((a, i) => (
                    <div key={i} className="flex items-baseline gap-3 group cursor-default">
                      <span className={`text-[10px] tabular-nums ${mutedClass} w-5`}>{String(i + 1).padStart(2, "0")}</span>
                      <span className={`text-sm font-bold transition-colors ${isDark ? "group-hover:text-pink-400" : "group-hover:text-blue-500"}`}>{a.name}</span>
                      <span className={`text-[10px] ${mutedClass}`}>— {a.medium}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====== REACH ====== */}
        <section id="reach" className="relative z-10 px-6 md:px-24 pt-40 pb-24">
          <div className="max-w-5xl mx-auto">
            <h2 className={`text-[10px] tracking-[0.4em] uppercase mb-10 ${accentClass}`}>&gt; reach</h2>
            <h3 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">let's talk.</h3>
            <p className={`text-sm mb-12 max-w-md ${mutedClass} leading-relaxed`}>
              got a project, a question, or just want to argue about design? i'm in.
            </p>
            <div className="flex flex-wrap gap-8 text-xs">
              {[
                { label: "email", value: "ambujasharma1111@gmail.com" },
                { label: "github", value: "ambujasharmaa" },
                { label: "linkedin", value: "ambujasharma" },
              ].map((link) => (
                <a key={link.label} href="#" className={`group flex flex-col gap-1 transition-colors ${isDark ? "text-white/40 hover:text-pink-400" : "text-black/40 hover:text-blue-500"}`}>
                  <span className={`text-[10px] uppercase tracking-[0.2em] ${accentClass}`}>{link.label}</span>
                  <span className="group-hover:underline underline-offset-4 text-sm">{link.value}</span>
                </a>
              ))}
            </div>
            <div className={`mt-32 pt-6 border-t ${borderClass} flex justify-between items-center`}>
              <span className={`text-[10px] ${mutedClass}`}>ambuja sharma © 2026</span>
              <span className={`text-[10px] ${mutedClass}`}>built with taste</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
