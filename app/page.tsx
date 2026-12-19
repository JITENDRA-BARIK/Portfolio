"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Lenis from "lenis";
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from "framer-motion";

const links = {
  github: "https://github.com/JITENDRA-BARIK",
  linkedin: "https://www.linkedin.com/in/jitendra-barik-939715306/",
};

const skills = ["HTML", "CSS", "JavaScript", "React", "Firebase"];
const certifications = [
  "Developing Back-End Apps with Node.js and Express",
  "Developing Front-End Apps with React",
  "Getting Started with Git and GitHub",
  "Introduction to HTML, CSS, & JavaScript",
];

const terminalScript = [
  { command: "whoami", output: ["> jitendra_barik"] },
  {
    command: "initializing_portfolio...",
    output: [
      "> Loading developer profile",
      "> Loading skills...",
      "> Loading projects...",
      "> Systems ready ✓",
    ],
  },
  { command: 'echo "Hello, World!"', output: ["> Welcome to my digital space."] },
];

type TerminalLine = { kind: "command" | "output"; text: string; id: number };

function HeroTerminalIntro({ motion }: { motion: boolean }) {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [activeCommand, setActiveCommand] = useState("");
  const [replayToken, setReplayToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lineId = 0;
    const finalLines = terminalScript.flatMap((step) => [
      { kind: "command" as const, text: step.command, id: lineId++ },
      ...step.output.map((text) => ({ kind: "output" as const, text, id: lineId++ })),
    ]);

    if (!motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLines(finalLines);
      setActiveCommand("");
      return;
    }

    setLines([]);
    setActiveCommand("");

    let commandIndex = 0;
    let characterIndex = 0;
    const appendLine = (kind: TerminalLine["kind"], text: string) => {
      setLines((current) => [...current, { kind, text, id: lineId++ }]);
    };

    const typeCommand = () => {
      if (cancelled) return;
      const step = terminalScript[commandIndex];
      if (characterIndex < step.command.length) {
        characterIndex += 1;
        setActiveCommand(step.command.slice(0, characterIndex));
        timer = setTimeout(typeCommand, 34 + (characterIndex % 3) * 7);
        return;
      }

      appendLine("command", step.command);
      setActiveCommand("");
      let outputIndex = 0;
      const revealOutput = () => {
        if (cancelled) return;
        if (outputIndex < step.output.length) {
          timer = setTimeout(() => {
            appendLine("output", step.output[outputIndex]);
            outputIndex += 1;
            revealOutput();
          }, 120);
          return;
        }

        commandIndex += 1;
        if (commandIndex < terminalScript.length) {
          characterIndex = 0;
          timer = setTimeout(typeCommand, 230);
        }
      };
      timer = setTimeout(revealOutput, 130);
    };

    timer = setTimeout(typeCommand, 320);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [motion, replayToken]);

  return (
    <div className="hero-composition hero-terminal-composition">
      <div className="terminal-window" role="group" aria-label="Developer terminal introduction">
        <div className="terminal-toolbar">
          <div className="terminal-window-controls" aria-hidden="true"><i className="terminal-dot-red" /><i className="terminal-dot-yellow" /><i className="terminal-dot-green" /></div>
          <span className="terminal-window-title">jitendra@portfolio — zsh</span>
          <button type="button" className="terminal-replay" onClick={() => setReplayToken((token) => token + 1)} aria-label="Replay terminal introduction">
            <span aria-hidden="true">↻</span> Replay
          </button>
        </div>
        <div className="terminal-screen" aria-hidden="true">
          {lines.map((line) => (
            <div className={`terminal-line terminal-line-${line.kind}`} key={line.id}>
              {line.kind === "command" ? <><span className="terminal-prompt">$</span> {line.text}</> : <span className={line.text.includes("Systems ready") ? "terminal-ready" : ""}>{line.text}</span>}
            </div>
          ))}
          <div className="terminal-line terminal-line-command terminal-active-line"><span className="terminal-prompt">$</span> {activeCommand}<i className="terminal-cursor" /></div>
        </div>
      </div>
      <p className="sr-only">Terminal introduction: whoami, Jitendra Barik. Loading developer profile, skills, and projects. Systems ready. Welcome to my digital space.</p>
    </div>
  );
}

const projects = [
  {
    id: "todo",
    number: "01",
    title: "To-Do App",
    kind: "FRONTEND / WEB APP",
    description: "A clean task list for adding and managing everyday tasks, built as a hands-on React and Tailwind CSS project.",
    technologies: ["React", "React Hooks", "Tailwind CSS"],
    repo: links.linkedin,
    live: "",
    visual: "tasks",
    details: "A small frontend project focused on making everyday task planning feel clear and simple.",
  },
  {
    id: "llama",
    number: "02",
    title: "LLaMA Chatbot",
    kind: "AI / CONVERSATIONAL APP",
    description: "A conversational chatbot powered by LLaMA through Ollama and LangChain. The configured model is llama3.2.",
    technologies: ["Python", "LangChain", "Ollama", "LLaMA"],
    repo: "https://github.com/JITENDRA-BARIK/llama-chatboot",
    live: "https://llama-chatboot.vercel.app/",
    visual: "chat",
    details: "Start a conversation with the deployed chatbot, or explore the Python implementation and setup in the repository.",
  },
  {
    id: "mask",
    number: "03",
    title: "Mask Detection AI",
    kind: "COMPUTER VISION / WEB DEMO",
    description: "A webcam-based image recognition demo that classifies a live camera feed as Mask or No Mask.",
    technologies: ["JavaScript", "TensorFlow.js", "Teachable Machine"],
    repo: "https://github.com/JITENDRA-BARIK/mask-detection-ai",
    live: "https://mask-detection-ai-mu.vercel.app/",
    visual: "mask",
    details: "The browser loads a Teachable Machine image model and displays its class predictions from the camera feed.",
  },
];

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className={diagonal ? "arrow diagonal" : "arrow"}><path d="M3.5 10h12M10 4.5l5.5 5.5-5.5 5.5" /></svg>;
}

type PortfolioProject = (typeof projects)[number];

const projectGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.04,
      staggerChildren: 0.14,
    },
  },
};

const projectCardVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const reducedProjectGridVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0 } },
};

const reducedProjectCardVariants: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
};

const mobileProjectRevealHidden = { opacity: 0, y: 32, rotateY: -9, rotateX: 3 };
const mobileProjectRevealVisible = { opacity: 1, y: 0, rotateY: 0, rotateX: 0 };

function ProjectCard({ project }: { project: PortfolioProject }) {
  const [flipped, setFlipped] = useState(false);
  const flipBack = useRef<HTMLButtonElement>(null);
  const flipFront = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (flipped) flipBack.current?.focus();
    else flipFront.current?.focus();
  }, [flipped]);

  return (
    <article className={`project-card3d ${flipped ? "is-flipped" : ""}`}>
      <div className="project-card3d-inner">
        <div className="project-face project-face-front">
          <div className={`project-art project-art-${project.visual}`} aria-hidden="true">
            <span className="project-art-index">{project.number} / FIELD NOTES</span>
            {project.visual === "tasks" && <div className="art-task-list"><span>THIS WEEK</span><b>Make room for<br />what matters.</b><i>✓ &nbsp; Plan the week</i><i>○ &nbsp; Build something useful</i><i>○ &nbsp; Keep learning</i></div>}
            {project.visual === "chat" && <div className="art-chat"><div className="art-chat-title"><span>🦙</span><b>llama / chat</b><i>ONLINE</i></div><div className="chat-bubble chat-user">How can I get started?</div><div className="chat-bubble chat-assistant">Let’s build something useful.</div><span className="art-model">LLAMA 3.2 · OLLAMA</span></div>}
            {project.visual === "mask" && <div className="art-mask"><div className="scan-corners"><span /><span /><span /><span /></div><div className="scan-face"><i /><b /><span /></div><div className="scan-line" /><span className="scan-status">MODEL READY · 2 CLASSES</span></div>}
          </div>
          <div className="project-card-front-copy">
            <div className="project-number">{project.number} <span>{project.kind}</span></div>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <div className="tag-row">{project.technologies.map((tech) => <span key={tech}>{tech}</span>)}</div>
            <span className="project-card-open">Click to explore <Arrow diagonal /></span>
          </div>
          <button ref={flipFront} className="project-flip-hit" type="button" aria-label={`Show details for ${project.title}`} aria-expanded={flipped} onClick={() => setFlipped(true)} />
        </div>
        <div className="project-face project-face-back" aria-hidden={!flipped} inert={!flipped}>
          <div className={`project-back-art project-art-${project.visual}`} aria-hidden="true"><span>{project.number}</span><i>{project.visual === "chat" ? "LLM" : project.visual === "mask" ? "VISION" : "WEB"}</i></div>
          <div className="project-back-copy">
            <span className="learning-label">{project.kind}</span>
            <h3>{project.title}</h3>
            <p>{project.details}</p>
            <div className="tag-row">{project.technologies.map((tech) => <span key={tech}>{tech}</span>)}</div>
            <div className="project-card-links">
              {project.live ? <a href={project.live} target="_blank" rel="noreferrer">Live demo <Arrow diagonal /></a> : null}
              <a href={project.repo} target="_blank" rel="noreferrer">{project.id === "todo" ? "LinkedIn profile" : "GitHub source"} <Arrow diagonal /></a>
            </div>
            <button ref={flipBack} type="button" className="project-card-close" onClick={() => setFlipped(false)}><Arrow diagonal /> Back to card</button>
          </div>
        </div>
      </div>
    </article>
  );
}

function MobileProjectReveal({ project, motionEnabled }: { project: PortfolioProject; motionEnabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.22 });
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = !motionEnabled || prefersReducedMotion === true;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [0.985, 1]), {
    stiffness: 120,
    damping: 24,
    mass: 0.7,
  });

  return (
    <motion.div
      ref={ref}
      className="mobile-project-reveal"
      initial={reduceMotion ? mobileProjectRevealVisible : mobileProjectRevealHidden}
      animate={reduceMotion || isInView ? mobileProjectRevealVisible : mobileProjectRevealHidden}
      transition={reduceMotion ? { duration: 0 } : {
        type: "spring",
        stiffness: 105,
        damping: 19,
        mass: 0.85,
        opacity: { duration: 0.35 },
      }}
    >
      <motion.div className="mobile-project-scroll" style={reduceMotion ? undefined : { scale }}>
        <ProjectCard project={project} />
      </motion.div>
    </motion.div>
  );
}

function ProjectsGrid({ projects: projectItems, motionEnabled }: { projects: readonly PortfolioProject[]; motionEnabled: boolean }) {
  const [isMobileLayout, setIsMobileLayout] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = !motionEnabled || prefersReducedMotion === true;
  const useDesktopReveal = !isMobileLayout && !reduceMotion;

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 620px)");
    const updateMobileLayout = () => setIsMobileLayout(mobileQuery.matches);
    updateMobileLayout();
    mobileQuery.addEventListener("change", updateMobileLayout);
    return () => mobileQuery.removeEventListener("change", updateMobileLayout);
  }, []);

  return (
    <motion.div
      className="project-grid3d"
      variants={useDesktopReveal ? projectGridVariants : reducedProjectGridVariants}
      initial={useDesktopReveal ? "hidden" : "visible"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
    >
      {projectItems.map((project) => (
        <motion.div
          className="project-motion-card"
          key={project.id}
          variants={useDesktopReveal ? projectCardVariants : reducedProjectCardVariants}
        >
          {isMobileLayout ? (
            <MobileProjectReveal project={project} motionEnabled={motionEnabled} />
          ) : (
            <ProjectCard project={project} />
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}

export default function Home() {
  const [motion, setMotion] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) setMotion(false);
    const onChange = (event: MediaQueryListEvent) => setMotion(!event.matches);
    reduced.addEventListener("change", onChange);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(entry.target.matches(".marquee-track") ? "is-active" : "is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    const marqueeTrack = document.querySelector(".marquee-track");
    if (marqueeTrack) observer.observe(marqueeTrack);
    return () => { reduced.removeEventListener("change", onChange); observer.disconnect(); };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("motion-off", !motion);
  }, [motion]);

  useEffect(() => {
    if (!motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
      lerp: 0.1,
      respectReducedMotion: true,
    });

    return () => lenis.destroy();
  }, [motion]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="topbar">
        <a className="wordmark brand-link" href="#top" aria-label="Jitendra Barik, home">
          <Image src="/jitendra-avatar.svg" alt="" width={44} height={44} priority className="brand-avatar" />
          Jitendra Barik<span className="period">.</span>
        </a>
        <nav className={menuOpen ? "nav-links open" : "nav-links"} aria-label="Main navigation">
          <a href="#about" onClick={closeMenu}>About</a><a href="#projects" onClick={closeMenu}>Projects</a><a href="#skills" onClick={closeMenu}>Skills</a><a href="#contact" onClick={closeMenu}>Contact</a>
        </nav>
        <div className="nav-right">
          <a className="nav-cta" href="#contact">Let’s talk <Arrow diagonal /></a>
          <button className="menu-toggle" aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        </div>
      </header>
      <button className="motion-toggle" onClick={() => setMotion(!motion)} aria-pressed={!motion} aria-label={motion ? "Turn motion off" : "Turn motion on"}><span className="motion-dot" />{motion ? "MOTION ON" : "MOTION OFF"}</button>

      <section className="hero" id="top" aria-label="Developer terminal introduction">
        <div className="hero-center" id="main">
          <HeroTerminalIntro motion={motion} />
        </div>
        <div className="hero-footer"><span>BHUBANESWAR, INDIA · 2024—2028</span><a className="scroll-hint" href="#about"><span className="scroll-line" /> SCROLL TO DISCOVER</a><div className="socials"><a href={links.linkedin} target="_blank" rel="noreferrer">LINKEDIN <Arrow diagonal /></a><a href={links.github} target="_blank" rel="noreferrer">GITHUB <Arrow diagonal /></a></div></div>
      </section>

      <div className="marquee" aria-hidden="true"><div className="marquee-track">{[0, 1].map((group) => <span className="marquee-sequence" key={group}>{Array.from({ length: 5 }, (_, repeat) => <span className="marquee-copy" key={repeat}>BUILD WITH PURPOSE <b>✳</b> MAKE IT USEFUL <b>✳</b> LEARN BY BUILDING <b>✳</b></span>)}</span>)}</div></div>

      <section className="section about" id="about">
        <div className="section-kicker reveal"><span>01 / THE PERSON BEHIND THE CODE</span><span>CURIOUS BY DEFAULT</span></div>
        <div className="about-layout">
          <figure className="about-portrait reveal">
            <Image src="/jitendra-about.jpg" alt="Jitendra Barik standing outdoors" fill quality={90} sizes="(max-width: 680px) 90vw, (max-width: 1100px) 40vw, 460px" className="about-portrait-image" />
            <span className="about-portrait-shade" aria-hidden="true" />
            <figcaption className="about-portrait-caption"><span>JITENDRA BARIK</span><span>BHUBANESWAR, INDIA</span></figcaption>
          </figure>
          <div className="about-story">
            <h2 className="reveal">Technology is<br />a starting point.<br /><em>People are the point.</em></h2>
            <div className="about-copy reveal"><p className="lead">I’m a Computer Science and Engineering student at Trident Academy of Technology, Bhubaneswar.</p><p>I’m interested in frontend development and building useful web applications. I like learning by making things, paying attention to the details people actually use, and improving with every project.</p><a className="text-link" href="#education">A little more about my journey <Arrow /></a></div>
          </div>
        </div>
        <div className="about-note reveal"><span>MY APPROACH</span><p>Stay curious. Make it clear.<br />Build something useful.</p><span className="note-index">01 — 03</span></div>
      </section>

      <section className="section projects" id="projects">
        <div className="section-kicker reveal"><span>02 / SELECTED WORK</span><span>SMALL STEPS, REAL PRACTICE</span></div>
        <div className="projects-heading reveal"><h2>Ideas are a start.<br /><em>This is the work.</em></h2><p>A mix of practical web builds and AI experiments, made to learn by doing.</p></div>
        <ProjectsGrid projects={projects} motionEnabled={motion} />
        <p className="project-source">Select a card to see project details, links, and technologies.</p>
      </section>

      <section className="section skills" id="skills">
        <div className="section-kicker reveal"><span>03 / TOOLS I’M LEARNING WITH</span><span>GROWING ONE PROJECT AT A TIME</span></div>
        <div className="skills-head reveal"><h2>Grounded in<br /><em>the fundamentals.</em></h2><p>These are the tools I’m currently building with. I keep the list focused and update it as I learn.</p></div>
        <div className="skill-list reveal" aria-label="Skills">{skills.map((skill, index) => <div className="skill-item" key={skill}><span className="skill-count">0{index + 1}</span><span>{skill}</span><span className="skill-symbol">↗</span></div>)}</div>
      </section>

      <section className="section education" id="education">
        <div className="section-kicker reveal"><span>04 / EDUCATION & LEARNING</span><span>ALWAYS IN PROGRESS</span></div>
        <div className="education-grid">
          <div className="education-main reveal"><h2>Build a strong<br /><em>foundation.</em></h2><div className="education-entry"><span className="entry-date">2024 — 2028</span><div><h3>B.Tech, Computer Science and Engineering</h3><p>Trident Academy of Technology<br />Bhubaneswar, India</p></div><span className="entry-mark">↗</span></div></div>
          <div className="learning reveal"><span className="learning-label">CONTINUING LEARNING</span><h3>Full Stack Web Development with GenAI</h3><p>Training and internship certification · Coding Ninjas in collaboration with IITM Pravartak Technologies Foundation</p><span className="learning-date">FEBRUARY — AUGUST 2025</span><div className="cert-divider"/><span className="learning-label">IBM CERTIFICATIONS · NOVEMBER 2025</span><ul>{certifications.map((cert) => <li key={cert}>{cert}</li>)}</ul></div>
        </div>
      </section>

      <footer className="contact" id="contact">
        <div className="section-kicker"><span>05 / THE NEXT CHAPTER</span><span>OPEN TO MEANINGFUL CONVERSATIONS</span></div>
        <p className="contact-pretitle">HAVE A PROJECT OR INTERNSHIP IN MIND?</p>
        <h2>Something good<br />starts with <em>hello.</em></h2>
        <div className="contact-bottom"><p>I’m open to internship opportunities, projects, and thoughtful collaboration. Find me on LinkedIn or GitHub.</p><a className="button button-primary contact-button" href={links.linkedin} target="_blank" rel="noreferrer">Let’s connect <Arrow diagonal /></a></div>
        <div className="footer-line"><a className="wordmark footer-mark" href="#top">JB<span>.</span></a><span>BUILT WITH CURIOSITY · BHUBANESWAR, INDIA</span><div className="footer-socials"><a href={links.linkedin} target="_blank" rel="noreferrer">LINKEDIN <Arrow diagonal /></a><a href={links.github} target="_blank" rel="noreferrer">GITHUB <Arrow diagonal /></a></div><span>© {new Date().getFullYear()} JITENDRA BARIK</span></div>
      </footer>
    </main>
  );
}
