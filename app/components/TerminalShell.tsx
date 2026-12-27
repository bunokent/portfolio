import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import {
  ABOUT,
  CERTIFICATES,
  EDUCATION,
  EMAIL,
  GITHUB_LABEL,
  GITHUB_URL,
  HOMETOWN,
  LINKEDIN_LABEL,
  LINKEDIN_URL,
  LOCATION,
  PHONE,
  PHONE_HREF,
  PROJECTS,
  RESUME_URL,
  SKILLS,
} from "~/lib/content";

/* ---------------------------------------------------------------- output model */

type Out = { kind: "out" | "muted" | "error" | "ok" | "blank"; text?: string; node?: ReactNode };
type Line = Out & { id: number };

type Command = {
  name: string;
  desc: string;
  run: (args: string[]) => Out[];
};

const PROMPT_USER = "visitor";
const PROMPT_HOST = "kent";
const PROMPT_PATH = "~";

const BANNER = `+-------------------------------+
|  KENT E. BUNO                 |
|  IT student / developer       |
+-------------------------------+`;

type FilterResult =
  | { kind: "all" }
  | { kind: "filter"; value: string }
  | { kind: "error"; output: Out[] };

function parseFilter(
  command: string,
  args: string[],
  aliases: Record<string, string>
): FilterResult {
  if (!args.length || (args.length === 1 && args[0].toLowerCase() === "--all")) {
    return { kind: "all" };
  }

  const token = args[0].toLowerCase();
  const value = token.startsWith("--") ? aliases[token.slice(2)] : undefined;
  if (args.length === 1 && value) return { kind: "filter", value };

  const options = Object.keys(aliases)
    .map((option) => `--${option}`)
    .join(", ");
  return {
    kind: "error",
    output: [
      { kind: "error", text: `Invalid filter for ${command}.` },
      {
        kind: "muted",
        text: `Available filters: ${options}. Use ${command} --all to show everything.`,
      },
    ],
  };
}

function buildCommands(onTheme: () => string): Record<string, Command> {
  const help: Command = {
    name: "help",
    desc: "list every command",
    run: () => [
      {
        kind: "out",
        node: (
          <dl className="term__help">
            {[
              ["help", "list every command"],
              ["about", "bio, location and education"],
              ["skills", "skills by group, e.g. --frontend"],
              ["projects", "filter by --web or --mobile"],
              ["education", "filter by --degree or --coursework"],
              ["certificate", "course certificates and verification"],
              ["contact", "filter with --email, --linkedin, --cv, etc."],
              ["theme", "switch between light and dark"],
              ["clear", "clear this screen"],
              ["whoami", "who is typing"],
              ["ls", "list the sections"],
            ].map(([name, desc]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
        ),
      },
      {
        kind: "muted",
        text: "Examples: projects --mobile, skills --frontend, contacts --linkedin, education --coursework.",
      },
      { kind: "muted", text: "Tab completes a command. ↑ and ↓ walk the history." },
    ],
  };

  const about: Command = {
    name: "about",
    desc: "bio, location and education",
    run: () => [
      ...ABOUT.map((p) => ({ kind: "out" as const, text: p })),
      { kind: "blank" },
      { kind: "muted", text: `Based in ${LOCATION}. From ${HOMETOWN}.` },
      { kind: "muted", text: `${EDUCATION.degree}, ${EDUCATION.university}.` },
    ],
  };

  const skills: Command = {
    name: "skills",
    desc: "skills grouped by area",
    run: (args) => {
      const filter = parseFilter("skills", args, {
        languages: "Languages",
        frontend: "Frontend Libraries & Tooling",
        backend: "Backend Frameworks & API Development",
        databases: "Databases",
        database: "Databases",
        mobile: "Mobile Development",
        "mobile-development": "Mobile Development",
        tools: "Developer Tools & Platforms",
        platforms: "Developer Tools & Platforms",
        "tools-and-platforms": "Developer Tools & Platforms",
        cloud: "Cloud Services",
        services: "Cloud Services",
        "cloud-and-services": "Cloud Services",
      });
      if (filter.kind === "error") return filter.output;

      const groups =
        filter.kind === "all"
          ? SKILLS
          : SKILLS.filter((group) => group.group === filter.value);
      return [
        {
          kind: "out",
          node: (
            <dl className="term__skills">
              {groups.map((g) => (
                <div key={g.group}>
                  <dt>{g.group}</dt>
                  <dd>{g.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          ),
        },
      ];
    },
  };

  const projects: Command = {
    name: "projects",
    desc: "filter projects by platform",
    run: (args) => {
      const filter = parseFilter("projects", args, {
        mobile: "mobile",
        web: "web",
      });
      if (filter.kind === "error") return filter.output;

      const projects =
        filter.kind === "all"
          ? PROJECTS
          : PROJECTS.filter((project) => project.category === filter.value);
      return [
        {
          kind: "out",
          node: (
            <ul className="term__projects">
              {projects.map((p) => (
                <li key={p.id}>{p.title}</li>
              ))}
            </ul>
          ),
        },
      ];
    },
  };

  const education: Command = {
    name: "education",
    desc: "degree, university and study areas",
    run: (args) => {
      const filter = parseFilter("education", args, {
        degree: "degree",
        university: "university",
        school: "university",
        coursework: "coursework",
        areas: "coursework",
        status: "status",
      });
      if (filter.kind === "error") return filter.output;

      const show = (value: string) => filter.kind === "all" || filter.value === value;
      const output: Out[] = [];
      if (show("degree")) output.push({ kind: "out", text: EDUCATION.degree });
      if (show("university")) {
        output.push({
          kind: "muted",
          text: `${EDUCATION.school} · ${EDUCATION.campus}`,
        });
      }
      if (show("status")) output.push({ kind: "muted", text: EDUCATION.status });
      if (show("coursework")) {
        output.push({
          kind: "out",
          node: (
            <ul className="term__projects">
              {EDUCATION.relevantAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          ),
        });
      }
      return output;
    },
  };

  const certificate: Command = {
    name: "certificate",
    desc: "course certificates and verification",
    run: () =>
      CERTIFICATES.map((cert) => ({
        kind: "out" as const,
        node: (
          <div className="term__certificate">
            <p>{cert.title}</p>
            <p>
              {cert.issuer} · {cert.completed}
              {cert.duration ? ` · ${cert.duration}` : ""}
            </p>
            {cert.instructor ? <p>Instructor: {cert.instructor}</p> : null}
            <a href={cert.verificationUrl} target="_blank" rel="noreferrer">
              Verify certificate
            </a>
          </div>
        ),
      })),
  };

  const contact: Command = {
    name: "contact",
    desc: "email, phone and profiles",
    run: (args) => {
      const filter = parseFilter("contact", args, {
        email: "email",
        phone: "phone",
        location: "location",
        "based-in": "location",
        from: "from",
        hometown: "from",
        github: "github",
        linkedin: "linkedin",
        cv: "cv",
        resume: "cv",
        profiles: "profiles",
      });
      if (filter.kind === "error") return filter.output;

      const entries = [
        {
          id: "email",
          content: (
            <>
              <span>email</span>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </>
          ),
        },
        {
          id: "phone",
          content: (
            <>
              <span>phone</span>
              <a href={PHONE_HREF}>{PHONE}</a>
            </>
          ),
        },
        {
          id: "location",
          content: (
            <>
              <span>based in</span>
              <span className="term__plain">{LOCATION}</span>
            </>
          ),
        },
        {
          id: "from",
          content: (
            <>
              <span>from</span>
              <span className="term__plain">{HOMETOWN}</span>
            </>
          ),
        },
        {
          id: "github",
          content: (
            <>
              <span>github</span>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                {GITHUB_LABEL}
              </a>
            </>
          ),
        },
        {
          id: "linkedin",
          content: (
            <>
              <span>linkedin</span>
              <a href={LINKEDIN_URL} target="_blank" rel="noreferrer">
                {LINKEDIN_LABEL}
              </a>
            </>
          ),
        },
        {
          id: "cv",
          content: (
            <>
              <span>cv</span>
              <a href={RESUME_URL} download>
                Kent_Buno_Resume.pdf
              </a>
            </>
          ),
        },
      ];
      const selectedEntries =
        filter.kind === "all"
          ? entries
          : entries.filter(
              (entry) =>
                entry.id === filter.value ||
                (filter.value === "profiles" &&
                  (entry.id === "github" || entry.id === "linkedin"))
            );
      return [
        {
          kind: "out",
          node: (
            <ul className="term__links">
              {selectedEntries.map((entry) => (
                <li key={entry.id}>{entry.content}</li>
              ))}
            </ul>
          ),
        },
      ];
    },
  };

  const theme: Command = {
    name: "theme",
    desc: "switch between light and dark",
    run: () => {
      const next = onTheme();
      return [{ kind: "ok", text: `Theme set to ${next}.` }];
    },
  };

  const clear: Command = {
    name: "clear",
    desc: "clear this screen",
    run: () => [],
  };

  const whoami: Command = {
    name: "whoami",
    desc: "who is typing",
    run: () => [
      { kind: "out", text: `${PROMPT_USER} — a guest on Kent's portfolio.` },
      { kind: "muted", text: "Kent E. Buno · IT student, aspiring software developer." },
    ],
  };

  const ls: Command = {
    name: "ls",
    desc: "list the sections",
    run: () => [
      { kind: "out", text: "about  work  skills  shell  education  certificate  contact" },
      { kind: "muted", text: "Run about, skills, projects, education, certificate or contact, or use the navigation above." },
    ],
  };

  const list = [help, about, skills, projects, education, certificate, contact, theme, clear, whoami, ls];
  const map: Record<string, Command> = {};
  for (const c of list) map[c.name] = c;
  map.contacts = contact;
  return map;
}

/* ---------------------------------------------------------------- component */

type Props = {
  onTheme: () => "light" | "dark";
};

const QUICK = ["help", "projects", "skills", "education", "contact", "certificate"];

export default function TerminalShell({ onTheme }: Props) {
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<Line[]>([
    {
      id: 0,
      kind: "out",
      node: <pre className="term__banner">{BANNER}</pre>,
    },
    {
      id: 1,
      kind: "muted",
      text: "A small shell on a portfolio. Type help to see available commands.",
    },
  ]);
  const nextId = useRef(2);
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const commands = useMemo(() => buildCommands(onTheme), [onTheme]);

  const push = useCallback((out: Out[]) => {
    setLines((prev) => [
      ...prev,
      ...out.map((o) => ({ ...o, id: nextId.current++ })),
    ]);
  }, []);

  const run = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      history.current = [...history.current, trimmed].slice(-40);
      historyIndex.current = -1;

      const [name, ...args] = trimmed.split(/\s+/);
      const cmd = commands[name.toLowerCase()];

      if (cmd?.name === "clear") {
        setLines([]);
        return;
      }

      if (!cmd) {
        push([
          { kind: "out", text: `visitor@kent:~$ ${trimmed}` },
          { kind: "error", text: `command not found: ${name}` },
          { kind: "muted", text: "Type help to see available commands." },
        ]);
        return;
      }

      push([{ kind: "out", text: `visitor@kent:~$ ${trimmed}` }, ...cmd.run(args)]);
    },
    [commands, push]
  );

  const submit = useCallback(
    (e?: FormEvent) => {
      e?.preventDefault();
      run(input);
      setInput("");
      inputRef.current?.focus();
    },
    [input, run]
  );

  const complete = useCallback(() => {
    const value = input.trim();
    const names = Object.keys(commands);
    if (!value) {
      push([{ kind: "muted", text: names.join("  ") }]);
      return;
    }
    const matches = names.filter((n) => n.startsWith(value.toLowerCase()));
    if (matches.length === 1) {
      setInput(matches[0]);
    } else if (matches.length > 1) {
      push([{ kind: "muted", text: matches.join("  ") }]);
    }
  }, [commands, input, push]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Tab") {
        // Keep Tab free to move focus when the line is empty or Shift is held.
        if (e.shiftKey || !input.trim()) return;
        e.preventDefault();
        complete();
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        const h = history.current;
        if (!h.length) return;
        const next = Math.min(historyIndex.current + 1, h.length - 1);
        historyIndex.current = next;
        setInput(h[h.length - 1 - next]);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const h = history.current;
        if (!h.length) return;
        const next = historyIndex.current - 1;
        historyIndex.current = next;
        setInput(next < 0 ? "" : h[h.length - 1 - next]);
      }
    },
    [complete, input]
  );

  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const focusInput = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;
    inputRef.current?.focus();
  };

  return (
    <div className="term" onClick={focusInput}>
      <div className="win__bar">
        <span className="win__title">
          <span className="win__pixels" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="win__url">visitor@kent: ~</span>
        </span>
        <span className="win__meta">bash</span>
      </div>

      <div className="term__body">
        <div
          className="term__output"
          ref={outputRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
        >
          {lines.map((line) => (
            <LineView key={line.id} line={line} />
          ))}
        </div>

        <form className="term__inputline" onSubmit={submit}>
          <span className="term__prompt" aria-hidden="true">
            <span className="term__user">{PROMPT_USER}</span>
            <span className="term__at">@</span>
            <span className="term__host">{PROMPT_HOST}</span>
            <span className="term__colon">:</span>
            <span className="term__path">{PROMPT_PATH}</span>
            <span className="term__dollar">$</span>
          </span>
          <span className="term__edit">
            <span className="term__typed" aria-hidden="true">
              {input}
            </span>
            <span className="term__caret" aria-hidden="true" />
            <input
              ref={inputRef}
              id="shell-input"
              className="term__field"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label="Terminal command"
              aria-describedby="shell-hint"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
          </span>
        </form>

        <div className="term__foot">
          <p id="shell-hint" className="term__hint">
              Run <b>help</b> for commands and filters.
          </p>
          <div className="term__quick" aria-label="Suggested commands">
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  run(q);
                  inputRef.current?.focus();
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LineView({ line }: { line: Line }) {
  if (line.node) {
    return <div className={`term__line term__line--${line.kind}`}>{line.node}</div>;
  }
  if (line.kind === "blank") {
    return <p className="term__line term__line--blank">&#8203;</p>;
  }
  if (line.text?.startsWith("visitor@kent:~$ ")) {
    return (
      <p className="term__line term__line--echo">
        <span className="term__echo-prompt">visitor@kent:~$</span>{" "}
        {line.text.replace("visitor@kent:~$ ", "")}
      </p>
    );
  }
  return <p className={`term__line term__line--${line.kind}`}>{line.text}</p>;
}
