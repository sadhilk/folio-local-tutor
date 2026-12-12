"use client";
import { useCallback, useEffect, useState } from "react";
import Markdown from "react-markdown";
import {
  BookOpen,
  Library,
  Activity,
  Cpu,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Code2,
  Braces,
  ChartNoAxesColumn,
  Database,
  ChartSpline,
  Network,
  BrainCircuit,
  Workflow,
  Check,
  ChevronRight,
  Menu,
  X,
  Layers,
  Search,
} from "lucide-react";
import { courses, topics } from "../lib/courses";
const icons = [
  Code2,
  Braces,
  ChartNoAxesColumn,
  Database,
  ChartSpline,
  Network,
  BrainCircuit,
  Workflow,
];
const palettes = [
  "mint",
  "peach",
  "violet",
  "blue",
  "gold",
  "pink",
  "aqua",
  "olive",
];
type State = { done: string[]; last: string; model: string };
type Status = { connected: boolean; models: string[] };
type Chat = { question: string; answer: string };
async function read(url: string, options?: RequestInit) {
  const r = await fetch(url, options);
  if (!r.ok) throw Error((await r.text()) || "Request failed");
  return r;
}
async function save(action: string, id: string, value?: unknown) {
  await read("/api/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, id, value }),
  });
}
const goto = (route: string) => {
  window.location.hash = route;
};
function Books() {
  return (
    <div aria-hidden="true" className="books">
      <div className="orbit"></div>
      {["bluebook", "orangebook", "greenbook"].map((c, i) => (
        <div key={c} className={"book " + c}>
          <div className="cover">
            <span>{i === 2 ? "ƒ(x)" : "{ }"}</span>
          </div>
          <div className="pages" />
        </div>
      ))}
    </div>
  );
}
export default function App() {
  const [route, setRoute] = useState("library"),
    [state, S] = useState<State>({ done: [], last: "", model: "" }),
    [status, U] = useState<Status | null>(null),
    [error, E] = useState(""),
    [filter, F] = useState("All courses"),
    [search, Q] = useState(""),
    [mobile, M] = useState(false);
  const reload = useCallback(
    async () => S(await (await read("/api/state")).json()),
    [],
  );
  const refresh = useCallback(async () => {
    try {
      U(await (await read("/api/models")).json());
    } catch {
      U({ connected: false, models: [] });
    }
  }, []);
  useEffect(() => {
    const nav = () => {
      setRoute(location.hash.slice(1) || "library");
      M(false);
      E("");
      window.scrollTo(0, 0);
    };
    nav();
    window.addEventListener("hashchange", nav);
    reload().catch((e) => E(e.message));
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("hashchange", nav);
    };
  }, [reload, refresh]);
  const [view, id] = route.split("/");
  const course = courses.find((c) => c.id === id?.split("-")[0]);
  const topic = topics.find((t) => t.id === id);
  const model = status?.models.includes(state.model) ? state.model : "";
  const last = topics.find((t) => t.id === state.last);
  const count = (cid: string) =>
    state.done.filter((id) => id.startsWith(cid + "-")).length;
  const label =
    status === null
      ? "Checking Ollama"
      : !status.connected
        ? "Ollama offline"
        : status.models.length
          ? "Ollama connected"
          : "No models installed";
  function navButton(target: string, label: string, Icon: typeof Library) {
    return (
      <a
        className={
          "nav " +
          (view === target ||
          (target === "library" && ["course", "lesson"].includes(view))
            ? "active"
            : "")
        }
        href={"#" + target}
      >
        <Icon size={18} />
        {label}
      </a>
    );
  }
  return (
    <div className="shell">
      <button
        aria-label="Open navigation"
        className="mobileMenu"
        onClick={() => M(!mobile)}
      >
        {mobile ? <X /> : <Menu />}
      </button>
      <aside className={mobile ? "show" : ""}>
        <a className="brand" href="#library">
          <span>
            <BookOpen />
          </span>
          Folio<span className="brandDot">.</span>
        </a>
        <small>LEARNING WORKSPACE</small>
        <nav>
          {navButton("library", "Course library", Library)}
          {navButton("progress", "My progress", Activity)}
          {navButton("models", "Model settings", Cpu)}
        </nav>
        <div className="sideBottom">
          <div className="local">
            <Cpu size={17} /> Local workspace
          </div>
          <a href="#models" className="connection">
            <i className={status?.connected ? "online" : ""} />
            {label}
          </a>
        </div>
      </aside>
      <main>
        <header>
          <span>Workspace</span>
          <ChevronRight size={14} />
          {view === "models"
            ? "Model settings"
            : view === "progress"
              ? "My progress"
              : "Course library"}
          <a href="#models" className="topStatus">
            <i className={status?.connected ? "online" : ""} />
            {label}
          </a>
        </header>
        <div className="content">
          {error && <p role="alert">{error}</p>}
          {view === "library" ? (
            <>
              <section className="hero">
                <div>
                  <a
                    className="heroButton"
                    href={"#lesson/" + (last?.id || "1-1-1")}
                  >
                    {last ? "Continue learning" : "Start learning"}{" "}
                    <ArrowRight size={16} />
                  </a>
                </div>
                <Books />
              </section>
              <div className="sectionTitle">
                <h2>Explore courses</h2>
                <span>8 courses · 96 topics</span>
              </div>
              <div className="toolbar">
                <div className="filters">
                  {["All courses", "Code", "Data", "AI"].map((f) => (
                    <button
                      key={f}
                      className={f === filter ? "selected" : ""}
                      onClick={() => F(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <label className="search">
                  <Search size={15} />
                  <input
                    aria-label="Search courses"
                    placeholder="Search courses"
                    value={search}
                    onChange={(e) => Q(e.target.value)}
                  />
                </label>
              </div>
              <div className="cards">
                {courses
                  .filter(
                    (c) =>
                      (filter === "All courses" || filter === c.category) &&
                      c.name.toLowerCase().includes(search.toLowerCase()),
                  )
                  .map((c) => {
                    const i = Number(c.id) - 1,
                      Icon = icons[i];
                    return (
                      <a key={c.id} className="card" href={"#course/" + c.id}>
                        <div className="cardtop">
                          <span className={"icon " + palettes[i]}>
                            <Icon size={25} />
                          </span>
                          <span className="category">{c.category}</span>
                        </div>
                        <h3>{c.name}</h3>
                        <p>{c.description}</p>
                        <div className="cardfoot">
                          <Layers size={14} />3 modules <b>·</b>{" "}
                          {count(c.id) ? count(c.id) + "/12 done" : "12 topics"}
                          <ArrowUpRight size={16} />
                        </div>
                      </a>
                    );
                  })}
              </div>
              {!courses.some(
                (c) =>
                  (filter === "All courses" || filter === c.category) &&
                  c.name.toLowerCase().includes(search.toLowerCase()),
              ) && <p>No matching courses.</p>}
            </>
          ) : view === "models" ? (
            <>
              <div className="eyebrow">LOCAL TUTOR</div>
              <h1>Model settings</h1>
              <section className="panel">
                <h2>{label}</h2>
                <p>
                  {!status
                    ? "Checking your local Ollama service…"
                    : !status.connected
                      ? "Open Ollama on your laptop, then retry the connection. Saved lessons remain available."
                      : !status.models.length
                        ? "Install a model in Ollama, then refresh this list. For example, run ollama pull gemma3:1b."
                        : "Choose the installed model that will teach your next lesson."}
                </p>
                {!!status?.models.length && (
                  <label>
                    Teaching model{" "}
                    <select
                      value={model}
                      onChange={async (e) => {
                        try {
                          await save("model", "", e.target.value);
                          await reload();
                        } catch (e) {
                          E(String(e));
                        }
                      }}
                    >
                      <option value="" disabled>
                        {state.model
                          ? "Selected model unavailable — choose another"
                          : "Choose a model"}
                      </option>
                      {status.models.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                )}
                <button
                  className="secondary"
                  onClick={() => {
                    U(null);
                    refresh();
                  }}
                >
                  <RefreshCw size={15} />{" "}
                  {status?.connected ? "Refresh models" : "Retry connection"}
                </button>
              </section>
            </>
          ) : view === "progress" ? (
            <>
              <div className="eyebrow">YOUR WORKSPACE</div>
              <h1>My progress</h1>
              <p>{state.done.length} of 96 topics completed</p>
              {last && (
                <a className="primary" href={"#lesson/" + last.id}>
                  Resume {last.name} <ArrowRight size={15} />
                </a>
              )}
              <div className="panel">
                {courses.map((c) => (
                  <a className="row" key={c.id} href={"#course/" + c.id}>
                    <span>{c.name}</span>
                    <progress value={count(c.id)} max={12} />
                    {count(c.id)}/12 <ChevronRight size={16} />
                  </a>
                ))}
              </div>
            </>
          ) : view === "course" && course ? (
            <>
              <a className="back" href="#library">
                ← Course library
              </a>
              <h1>{course.name}</h1>
              <p>
                {course.description} · {count(course.id)}/12 topics complete
              </p>
              {course.modules.map((m, i) => (
                <details key={m.name} open className="panel">
                  <summary>
                    <small>MODULE 0{i + 1}</small> {m.name}
                  </summary>
                  {m.topics.map((t) => (
                    <a className="row" href={"#lesson/" + t.id} key={t.id}>
                      {state.done.includes(t.id) ? (
                        <Check size={17} />
                      ) : (
                        <BookOpen size={17} />
                      )}
                      <span>{t.name}</span>
                      <ChevronRight size={16} />
                    </a>
                  ))}
                </details>
              ))}
            </>
          ) : view === "lesson" && topic ? (
            <Lesson
              key={topic.id}
              topic={topic}
              model={model}
              label={label}
              done={state.done.includes(topic.id)}
              reload={reload}
            />
          ) : (
            <a href="#library">Return to course library</a>
          )}
        </div>
      </main>
    </div>
  );
}
function Lesson({
  topic,
  model,
  label,
  done,
  reload,
}: {
  topic: (typeof topics)[number];
  model: string;
  label: string;
  done: boolean;
  reload: () => Promise<void>;
}) {
  const { id } = topic;
  const [body, B] = useState(""),
    [source, V] = useState(""),
    [chat, C] = useState<Chat[]>([]),
    [question, Q] = useState(""),
    [busy, W] = useState(false),
    [ready, R] = useState(false),
    [error, E] = useState(""),
    [reply, A] = useState("");
  useEffect(() => {
    let active = true;
    (async () => {
      await save("open", id);
      await reload();
      const d = await (await read("/api/state?topic=" + id)).json();
      if (active) {
        B(d.lesson?.body || "");
        V(d.lesson?.model || "");
        C(d.chat);
        R(true);
      }
    })().catch((e) => {
      if (active) E(e.message);
    });
    return () => {
      active = false;
    };
  }, [id, reload]);
  async function teach(q?: string) {
    if (busy) return;
    W(true);
    E("");
    A("");
    try {
      const r = await read("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, model, question: q }),
      });
      const reader = r.body!.pipeThrough(new TextDecoderStream()).getReader();
      let text = "";
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        text += part.value;
        if (q) A(text);
        else B(text);
      }
      const saved = await (await read("/api/state?topic=" + id)).json();
      B(saved.lesson.body);
      V(saved.lesson.model);
      C(saved.chat);
      if (q) Q("");
    } catch (e) {
      E(e instanceof Error ? e.message : "Please retry the lesson.");
      if (!q) B("");
    } finally {
      W(false);
      A("");
    }
  }
  async function mark(next: boolean) {
    try {
      await save("done", id, next || !done);
      await reload();
      if (next) {
        const after = topics[topics.findIndex((t) => t.id === id) + 1];
        goto(
          after?.course === topic.course
            ? "lesson/" + after.id
            : "course/" + id.split("-")[0],
        );
      }
    } catch (e) {
      E(String(e));
    }
  }
  return (
    <>
      <a className="back" href={"#course/" + id.split("-")[0]}>
        ← {topic.course}
      </a>
      <div className="eyebrow">{topic.module}</div>
      <h1>{topic.name}</h1>
      <section className="panel">
        <div className="lessonMeta">
          <BookOpen size={16} />{" "}
          {source ? "Lesson by " + source : "Tutor lesson"}
        </div>
        {error && <p role="alert">{error}</p>}
        {body ? (
          <article>
            <Markdown>{body}</Markdown>
          </article>
        ) : (
          <>
            <p>
              {ready
                ? "Generate an explanation, worked example, and practice question for this topic."
                : "Opening your lesson…"}
            </p>
            <button
              className="primary"
              disabled={!ready || !model || busy}
              onClick={() => teach()}
            >
              {busy ? "Preparing lesson…" : "Generate lesson"}{" "}
              <ArrowRight size={16} />
            </button>
          </>
        )}
        {!model && (
          <p>
            <a href="#models">{label} · Open model settings →</a>
          </p>
        )}
      </section>
      {body && !(!source && busy) && (
        <section className="panel">
          <h2>Ask your tutor</h2>
          {chat.map((c, i) => (
            <article key={i}>
              <strong>{c.question}</strong>
              <Markdown>{c.answer}</Markdown>
            </article>
          ))}
          {reply && (
            <article aria-live="polite">
              <Markdown>{reply}</Markdown>
            </article>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              teach(question.trim());
            }}
          >
            <textarea
              aria-label="Question or practice answer"
              placeholder="Ask a question or try the practice exercise…"
              value={question}
              maxLength={4000}
              onChange={(e) => Q(e.target.value)}
            />
            <button
              className="primary"
              disabled={!model || busy || !question.trim()}
            >
              {busy ? "Tutor is writing…" : "Send to tutor"}
            </button>
          </form>
        </section>
      )}
      <div className="actions">
        <button
          className="secondary"
          disabled={!ready || busy}
          onClick={() => mark(false)}
        >
          {done ? "Undo completion" : "Mark done"}
        </button>
        <button
          className="primary"
          disabled={!ready || busy}
          onClick={() => mark(true)}
        >
          Mark done & continue <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}
