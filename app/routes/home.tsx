import type { Route } from "./+types/home";
import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import SiteNav from "~/components/SiteNav";
import TerminalShell from "~/components/TerminalShell";
import PixelCursor from "~/components/PixelCursor";
import PixelMark from "~/components/PixelMark";
import {
  ABOUT,
  AVAILABILITY,
  CERTIFICATES,
  EDUCATION,
  EMAIL,
  GITHUB_LABEL,
  GITHUB_URL,
  HERO_BIO,
  HOMETOWN,
  LINKEDIN_LABEL,
  LINKEDIN_URL,
  LOCATION,
  NAME,
  PHONE,
  PHONE_HREF,
  PORTRAIT_IMAGE,
  PROJECTS,
  RESUME_URL,
  ROLE,
  SCHOOL_LOGO,
  SCHOOL_LOGO_ALT,
  SKILLS,
  UNIVERSITY,
} from "~/lib/content";

export const SITE_URL = "https://bunokent.site";
export const SITE_TITLE = `${NAME} | ${ROLE}`;
export const SITE_DESCRIPTION = `${HERO_BIO} Based in ${LOCATION}.`;

export function meta({}: Route.MetaArgs) {
  return [
    { title: SITE_TITLE },
    { name: "description", content: SITE_DESCRIPTION },
    // Open Graph (link previews, search engines)
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: `${NAME} · Portfolio` },
    { property: "og:url", content: `${SITE_URL}/` },
    { property: "og:title", content: SITE_TITLE },
    { property: "og:description", content: SITE_DESCRIPTION },
    { property: "og:image", content: `${SITE_URL}/og-image.png` },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: `Pixel “K” monogram — ${NAME}, ${ROLE}` },
    { property: "og:locale", content: "en_US" },
    // X / Twitter card
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: SITE_TITLE },
    { name: "twitter:description", content: SITE_DESCRIPTION },
    { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
  ];
}

export const links: Route.LinksFunction = () => [
  { rel: "canonical", href: `${SITE_URL}/` },
];

// Structured data so search engines show this as a person/portfolio, not a
// generic page. Rendered server-side as JSON-LD in the Home component.
const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: NAME,
  url: `${SITE_URL}/`,
  email: `mailto:${EMAIL}`,
  jobTitle: ROLE,
  homeLocation: { "@type": "Place", name: LOCATION },
  alumniOf: { "@type": "CollegeOrUniversity", name: UNIVERSITY },
  sameAs: [GITHUB_URL, LINKEDIN_URL],
};

type Theme = "light" | "dark";

export default function Home() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [activeId, setActiveId] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  /* ---------------------------------------------------------------- theme */
  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === "light" ? "light" : "dark");
  }, []);

  const applyTheme = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {
      /* storage can be unavailable */
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#1a1b26" : "#fffcf0");
    setTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  }, [applyTheme]);

  const terminalTheme = useCallback((): Theme => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const next: Theme = current === "dark" ? "light" : "dark";
    applyTheme(next);
    return next;
  }, [applyTheme]);

  /* ---------------------------------------------------------------- lenis + anchors */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | null = null;
    let raf: ((time: number) => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, touchMultiplier: 1.5 });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      raf = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest?.(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href) as HTMLElement | null;
      if (!target) return;

      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.05 });
      } else {
        target.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start",
        });
      }
      window.history.replaceState(null, "", href);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };

    document.addEventListener("click", onClick);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", refresh);
      if (raf) gsap.ticker.remove(raf);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  /* ---------------------------------------------------------------- scroll reveals */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal='up']").forEach((el) => {
        gsap.from(el, {
          y: 16,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal='stagger']").forEach((group) => {
        gsap.from(Array.from(group.children), {
          y: 16,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 86%", once: true },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  /* ---------------------------------------------------------------- active section */
  useEffect(() => {
    const ids = ["about", "work", "skills", "education", "contact"];
    let frame = 0;

    const update = () => {
      frame = 0;
      const marker = window.innerHeight * 0.34;
      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= marker) current = id;
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  /* ---------------------------------------------------------------- copy email */
  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2400);
    } catch {
      setCopyState("error");
      window.setTimeout(() => setCopyState("idle"), 3200);
    }
  }, []);

  return (
    <div ref={rootRef} id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <div className="intro-screen" aria-hidden="true">
        <div className="intro-screen__content">
          <PixelMark size={56} className="intro-screen__logo" />
          <span className="intro-screen__name">{NAME}</span>
          <span className="intro-screen__role">{ROLE}</span>
          <span className="intro-screen__pixels" aria-hidden="true">
            {Array.from({ length: 10 }, (_, index) => (
              <i key={index} />
            ))}
          </span>
        </div>
      </div>

      <a className="skip" href="#main">
        Skip to content
      </a>

      <SiteNav theme={theme} activeId={activeId} onToggleTheme={toggleTheme} />

      <main id="main" tabIndex={-1}>
        {/* ------------------------------------------------------------ hero */}
        <section className="hero" aria-labelledby="hero-name">
          <PixelCursor />
          <div className="wrap hero__wrap">
            <div className="hero__main">
              <p className="hero__kicker">
                <span className="hero__kicker-mark" aria-hidden="true" />
                {UNIVERSITY}
              </p>
              <h1 id="hero-name" className="hero__name" aria-label={NAME}>
                <span className="hero__line">
                  <span>Kent E.</span>
                </span>
                <span className="hero__line hero__line--offset">
                  <span>
                    Buno
                    <span className="hero__stop" aria-hidden="true" />
                  </span>
                </span>
              </h1>

              <div className="hero__intro">
                <p className="hero__role">{ROLE}</p>
                <p className="hero__bio">{HERO_BIO}</p>
                <p className="hero__avail">
                  <span className="hero__dot" aria-hidden="true" />
                  {AVAILABILITY}
                </p>
                <div className="hero__actions">
                  <a className="btn btn--solid" href="#work">
                    See projects
                  </a>
                  <a className="btn btn--outline" href={`mailto:${EMAIL}`}>
                    Email me
                  </a>
                  <a className="btn btn--ghost" href={RESUME_URL} download>
                    Download Résumé
                  </a>
                </div>
              </div>
            </div>

            <aside className="hero__side" aria-label="Portrait and details">
              <figure className="portrait">
                <div className="portrait__frame">
                  <img
                    src={PORTRAIT_IMAGE}
                    alt={`Portrait of ${NAME}`}
                    width="640"
                    height="800"
                    decoding="async"
                  />
                </div>
                <figcaption className="portrait__cap">
                  <span>{NAME}</span>
                  <span>{LOCATION}</span>
                </figcaption>
              </figure>

              <dl className="hero__facts">
                <div>
                  <dt>Based in</dt>
                  <dd>{LOCATION}</dd>
                </div>
                <div>
                  <dt>From</dt>
                  <dd>{HOMETOWN}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={PHONE_HREF}>{PHONE}</a>
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        {/* ------------------------------------------------------------ about */}
        <section id="about" className="section about" aria-labelledby="about-title">
          <div className="wrap">
            <div className="section__heading">
              <SectionLabel index="01" slug="about" />
              <h2 id="about-title" className="section__title">
                About
              </h2>
            </div>
            <div className="about__grid">
              <div className="about__statement" data-reveal="up">
                <p className="about__big">{ABOUT[0]}</p>
                {ABOUT.slice(1).map((paragraph, i) => (
                  <p key={i} className="about__small">
                    {paragraph}
                  </p>
                ))}
              </div>
              <dl className="about__facts">
                <div>
                  <dt>From</dt>
                  <dd>{HOMETOWN}</dd>
                </div>
                <div>
                  <dt>Based in</dt>
                  <dd>{LOCATION}</dd>
                </div>
                <div>
                  <dt>Studying</dt>
                  <dd>{EDUCATION.degree}</dd>
                </div>
                <div>
                  <dt>University</dt>
                  <dd>{EDUCATION.university}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{AVAILABILITY}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------ work */}
        <section id="work" className="band work" aria-labelledby="work-title">
          <div className="wrap">
            <div className="section__head">
              <div className="section__heading">
                <SectionLabel index="02" slug="work" />
                <h2 id="work-title" className="section__title">
                  Projects
                </h2>
              </div>
              <p className="section__lead">
                A selection of projects I’ve helped shape, from business tools
                to interactive learning experiences.
              </p>
            </div>

            <ProjectCarousel projects={PROJECTS} />
          </div>
        </section>

        {/* ------------------------------------------------------------ skills */}
        <section id="skills" className="section skills" aria-labelledby="skills-title">
          <div className="wrap">
            <div className="section__head">
              <div className="section__heading">
                <SectionLabel index="03" slug="skills" />
                <h2 id="skills-title" className="section__title">
                  Skills
                </h2>
              </div>
              <p className="section__lead">
                The tools and technologies I work with, grouped by how I use them.
              </p>
            </div>
            <dl className="skill-table" data-reveal="stagger">
              {SKILLS.map((group) => (
                <div className="skill-row" key={group.group}>
                  <dt>{group.group}</dt>
                  <dd>
                    {group.items.map((item, i) => (
                      <span key={item}>
                        {i > 0 ? ", " : null}
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ------------------------------------------------------------ shell */}
        <section id="shell" className="section shell" aria-labelledby="shell-title">
          <div className="wrap shell__grid">
            <div className="shell__intro">
              <SectionLabel index="04" slug="shell" />
              <h2 id="shell-title" className="section__title">
                Open a shell
              </h2>
              <p className="shell__lead">
                I do most of my work in the terminal. This one runs a few
                commands about me. Try one.
              </p>
              <p className="shell__note">
                Try projects --mobile, skills --frontend, contacts --linkedin, or education --coursework.
              </p>
            </div>
            <div className="shell__term">
              <TerminalShell onTheme={terminalTheme} />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------ education */}
        <section
          id="education"
          className="section education"
          aria-labelledby="education-title"
        >
          <div className="wrap education__grid">
            <div className="section__heading">
              <SectionLabel index="05" slug="education" />
              <h2 id="education-title" className="section__title">
                Education
              </h2>
            </div>
            <div className="education__record">
              <div className="education__school">
                <div className="education__logo">
                  <img
                    src={SCHOOL_LOGO}
                    alt={SCHOOL_LOGO_ALT}
                    width="88"
                    height="88"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="education__school-copy">
                  <p className="education__degree">{EDUCATION.degree}</p>
                  <p className="education__meta">{EDUCATION.school}</p>
                  <p className="education__meta education__meta--dim">{EDUCATION.campus}</p>
                  <p className="education__year">{EDUCATION.status}</p>
                </div>
              </div>
              <p className="education__summary">{EDUCATION.summary}</p>
              <p className="education__label">Relevant coursework / areas</p>
              <ul className="education__courses" aria-label="Relevant coursework and study areas">
                {EDUCATION.relevantAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- certificate */}
        <section
          id="certificates"
          className="section certificates"
          aria-labelledby="certificates-title"
        >
          <div className="wrap">
            <div className="section__head">
              <div className="section__heading">
                <SectionLabel index="06" slug="certificates" />
                <h2 id="certificates-title" className="section__title">
                  Certificates
                </h2>
              </div>
              <p className="section__lead">
                Coursework and credentials completed through online learning platforms.
              </p>
            </div>

            {CERTIFICATES.map((cert) => (
              <article className="certificate__card" data-reveal="up" key={cert.id}>
                <a
                  className="certificate__preview"
                  href={cert.image}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open the full-size certificate image"
                >
                  <img
                    src={cert.image}
                    alt={`${cert.issuer} certificate of completion: ${cert.title}`}
                    width={cert.imageWidth}
                    height={cert.imageHeight}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <div className="certificate__details">
                  <div>
                    <p className="certificate__issuer">
                      {cert.issuer} · Certificate of completion
                    </p>
                    <h3 className="certificate__title">{cert.title}</h3>
                    {cert.instructor ? (
                      <p className="certificate__instructor">{cert.instructor}</p>
                    ) : null}
                  </div>

                  <dl className="certificate__facts">
                    <div>
                      <dt>Completed</dt>
                      <dd>{cert.completed}</dd>
                    </div>
                    {cert.duration ? (
                      <div>
                        <dt>Duration</dt>
                        <dd>{cert.duration}</dd>
                      </div>
                    ) : null}
                    <div>
                      <dt>Certificate ID</dt>
                      <dd>{cert.number}</dd>
                    </div>
                  </dl>

                  <a
                    className="btn btn--outline"
                    href={cert.verificationUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Verify certificate
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* -------------------------------------------------------------- contact */}
      <section id="contact" className="band close" aria-labelledby="contact-title">
        <div className="wrap close__grid">
          <div className="close__copy">
            <SectionLabel index="07" slug="contact" />
            <h2 id="contact-title" className="close__title">
              Hiring an intern?
            </h2>
            <p className="close__lead">
              I&rsquo;m looking for an internship on a web or product team starting
              January 2027. Email me if you&rsquo;re hiring, or if you just want
              to talk about a project.
            </p>
            <a className="close__addr" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            <div className="close__actions">
              <a className="btn btn--accent" href={`mailto:${EMAIL}`}>
                Email me
              </a>
              <button type="button" className="btn btn--ghost" onClick={copyEmail}>
                {copyState === "copied" ? "Copied" : "Copy email"}
              </button>
              <a className="btn btn--ghost" href={RESUME_URL} download>
                Download Résumé
              </a>
            </div>
            <p className="close__status" role="status" aria-live="polite">
              {copyState === "copied"
                ? "Email copied to clipboard."
                : copyState === "error"
                  ? "Copy failed — use the email link."
                  : ""}
            </p>
          </div>

          <div className="close__side">
            <dl className="close__facts">
              <div>
                <dt>Based in</dt>
                <dd>{LOCATION}</dd>
              </div>
              <div>
                <dt>From</dt>
                <dd>{HOMETOWN}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={PHONE_HREF}>{PHONE}</a>
                </dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{AVAILABILITY}</dd>
              </div>
            </dl>
            <nav className="close__links" aria-label="Profiles">
              <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                <span>GitHub</span>
                <span>{GITHUB_LABEL}</span>
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noreferrer">
                <span>LinkedIn</span>
                <span>{LINKEDIN_LABEL}</span>
              </a>
            </nav>
          </div>
        </div>
      </section>

      <footer className="band footer">
        <div className="wrap footer__inner">
          <p className="footer__id">
            <PixelMark size={16} />
            <span>
              &copy; {new Date().getFullYear()} {NAME}
            </span>
          </p>
          <p>Built with React, TypeScript &amp; Tailwind</p>
          <a href="#top">Back to top</a>
        </div>
      </footer>
    </div>
  );
}

/* ---------------------------------------------------------------- small helpers */

/* ---------------------------------------------------------------- project carousel */

type Project = (typeof PROJECTS)[number];

function ProjectCarousel({ projects }: { projects: typeof PROJECTS }) {
  const [filter, setFilter] = useState<"all" | "web" | "mobile">("all");
  const filters = [
    { id: "all", label: "All" },
    { id: "web", label: "Web" },
    { id: "mobile", label: "Mobile" },
  ] as const;
  const visibleProjects =
    filter === "all" ? projects : projects.filter((project) => project.category === filter);

  return (
    <>
      <div className="work-project-filters">
        <p className="work-project-filters__label">Browse by platform</p>
        <div className="work-project-filters__options" role="group" aria-label="Filter projects">
          {filters.map(({ id, label }) => {
            const count =
              id === "all"
                ? projects.length
                : projects.filter((project) => project.category === id).length;

            return (
              <button
                key={id}
                type="button"
                className={`work-project-filters__button${filter === id ? " is-active" : ""}`}
                onClick={() => setFilter(id)}
                aria-pressed={filter === id}
                aria-controls="project-results"
              >
                {label}
                <span>{String(count).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visibleProjects.length} {filter === "all" ? "total" : filter} projects
      </p>
      <div className="work-showcase" id="project-results">
        {visibleProjects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article
      id={`project-${project.id}`}
      className={`work-project${project.layout === "tall" ? " work-project--portrait" : ""}`}
      data-reveal="up"
    >
      {project.screenshots?.length ? (
        <ProjectSlideshow title={project.title} screenshots={project.screenshots} />
      ) : (
        <div
          className="work-project__no-preview"
          role="img"
          aria-label={`${project.title} preview unavailable`}
        >
          <span>{project.title}</span>
          <small>Preview unavailable</small>
        </div>
      )}

      <div className="work-project__content">
        <div className="work-project__meta">
          <span>Project {String(index + 1).padStart(2, "0")}</span>
          <span className="work-project__category">
            {project.category === "mobile" ? "Mobile" : "Web"}
          </span>
          {(project.role || project.date) && (
            <span className="work-project__role">
              {[project.role, project.date].filter(Boolean).join(" · ")}
            </span>
          )}
        </div>
        <div className="work-project__intro">
          <h3 className="work-project__title">{project.title}</h3>
          {project.summary && <p className="work-project__summary">{project.summary}</p>}
        </div>

        {project.stack && project.stack.length > 0 && (
          <div className="work-project__section">
            <h4 className="work-project__label">Built with</h4>
            <ul className="work-project__stack" aria-label="Technology stack">
              {project.stack.map((technology) => (
                <li key={technology}>{technology}</li>
              ))}
            </ul>
          </div>
        )}

        {project.features && project.features.length > 0 && (
          <details className="work-project__highlights">
            <summary className="work-project__highlights-summary">
              <span className="work-project__label">Highlights</span>
              <span className="work-project__highlights-count">
                {project.features.length} items
              </span>
              <span className="work-project__highlights-icon" aria-hidden="true" />
            </summary>
            <ul className="work-project__features">
              {project.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </details>
        )}

        {project.links && project.links.length > 0 && (
          <div className="work-project__links">
            {project.links.map((link) => (
              <a key={link.label} href={link.url} className="btn btn--outline" target="_blank" rel="noreferrer">
                {link.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function ProjectSlideshow({
  title,
  screenshots,
}: {
  title: string;
  screenshots: NonNullable<Project["screenshots"]>;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || screenshots.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % screenshots.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, screenshots.length]);

  const showSlide = (nextIndex: number) => {
    setPaused(true);
    setActiveIndex((nextIndex + screenshots.length) % screenshots.length);
  };

  return (
    <div className="work-slider" role="region" aria-roledescription="carousel" aria-label={`${title} screenshots`}>
      <div className="work-slider__frame">
        {screenshots.map((screenshot, slideIndex) => (
          <figure
            key={screenshot.src}
            className={`work-slider__slide${slideIndex === activeIndex ? " is-active" : ""}`}
            aria-hidden={slideIndex !== activeIndex}
          >
            <img src={screenshot.src} alt={screenshot.alt} loading="lazy" decoding="async" />
          </figure>
        ))}
      </div>
      <div className="work-slider__controls">
        <p className="work-slider__caption">
          {screenshots[activeIndex].caption || `${title} screenshot`}
          <span>{String(activeIndex + 1).padStart(2, "0")} / {String(screenshots.length).padStart(2, "0")}</span>
        </p>
        {screenshots.length > 1 && (
          <div className="work-slider__actions" aria-label="Screenshot controls">
            <div className="work-slider__dots" aria-label="Choose screenshot">
              {screenshots.map((screenshot, slideIndex) => (
                <button
                  key={screenshot.src}
                  type="button"
                  className={`work-slider__dot${slideIndex === activeIndex ? " is-active" : ""}`}
                  onClick={() => showSlide(slideIndex)}
                  aria-label={`Show screenshot ${slideIndex + 1}`}
                  aria-current={slideIndex === activeIndex ? "true" : undefined}
                />
              ))}
            </div>
            <button type="button" className="work-slider__button" onClick={() => showSlide(activeIndex - 1)} aria-label="Previous screenshot">
              <span className="work-slider__arrow work-slider__arrow--previous" aria-hidden="true" />
            </button>
            <button type="button" className="work-slider__button" onClick={() => showSlide(activeIndex + 1)} aria-label="Next screenshot">
              <span className="work-slider__arrow work-slider__arrow--next" aria-hidden="true" />
            </button>
            {!reducedMotion && (
              <button
                type="button"
                className="work-slider__play"
                onClick={() => setPaused((current) => !current)}
              >
                {paused ? "Play" : "Pause"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SectionLabel({ index, slug }: { index: string; slug: string }) {
  return (
    <p className="eyebrow" aria-hidden="true">
      <span className="eyebrow__mark" />
      <span>{index}</span>
      <span className="eyebrow__sep">/</span>
      <span>{slug}</span>
    </p>
  );
}
