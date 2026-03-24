import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { apiFetch } from "../apiClient";

type Explanation = {
  id: string;
  content: string;
  exampleCode?: string | null;
};

type Topic = {
  id: string;
  title: string;
  module?: { title: string } | null;
};

/* ── Copy-button code block ── */
function CodeBlock({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div style={styles.codeWrap}>
      <button style={styles.copyBtn} onClick={copy} title="Copy code">
        {copied ? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
        )}
      </button>
      <pre style={styles.codePre}><code>{children}</code></pre>
    </div>
  );
}

/* ── Section number badge counter ── */
let sectionCounter = 0;
function resetCounter() { sectionCounter = 0; }

/* ── Markdown component overrides ── */
function buildComponents(): React.ComponentProps<typeof ReactMarkdown>["components"] {
  return {
    /* h1 → large lesson title */
    h1: ({ children }) => (
      <h1 style={styles.h1}>{children}</h1>
    ),

    /* h2 → numbered section with blue badge */
    h2: ({ children }) => {
      sectionCounter += 1;
      const num = sectionCounter;
      return (
        <div style={styles.h2Wrap}>
          <span style={styles.numBadge}>{num}</span>
          <h2 style={styles.h2}>{children}</h2>
        </div>
      );
    },

    /* h3 → plain sub-heading */
    h3: ({ children }) => <h3 style={styles.h3}>{children}</h3>,

    /* paragraph */
    p: ({ children }) => <p style={styles.p}>{children}</p>,

    /* bold */
    strong: ({ children }) => <strong style={styles.strong}>{children}</strong>,

    /* italic */
    em: ({ children }) => <em style={styles.em}>{children}</em>,

    /* bullet list */
    ul: ({ children }) => <ul style={styles.ul}>{children}</ul>,

    /* ordered list */
    ol: ({ children }) => <ol style={styles.ol}>{children}</ol>,

    /* list item — standard bullet dot */
    li: ({ children }) => (
      <li style={styles.li}>
        <span style={styles.liDot}>•</span>
        <span>{children}</span>
      </li>
    ),

    /* inline code */
    code: ({ inline, children }: any) =>
      inline ? (
        <code style={styles.inlineCode}>{children}</code>
      ) : (
        <CodeBlock>{String(children).replace(/\n$/, "")}</CodeBlock>
      ),

    /* standalone pre — ignore, handled by code above */
    pre: ({ children }) => <>{children}</>,

    /* blockquote */
    blockquote: ({ children }) => (
      <blockquote style={styles.blockquote}>{children}</blockquote>
    ),

    /* horizontal rule → section divider */
    hr: () => <hr style={styles.hr} />,
  };
}

/* ═══════════════════════════════ PAGE ═══════════════════════════════ */
export const TopicPage: React.FC = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!topicId) return;
      setLoading(true);
      setError(null);
      try {
        const t = await apiFetch<Topic>(`/topics/${topicId}`);
        setTopic(t);
        const exp = await apiFetch<Explanation>(`/topics/${topicId}/explanation`);
        setExplanation(exp);
      } catch (err: any) {
        setError(err.message || "Failed to load topic");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [topicId]);

  /* reset heading counter each render */
  resetCounter();
  const mdComponents = buildComponents();

  const copyExampleCode = () => {
    if (!explanation?.exampleCode) return;
    navigator.clipboard.writeText(explanation.exampleCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 1800);
  };

  return (
    <div style={styles.page}>
      {/* ── Header ── */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>
            ← Back to Dashboard
          </button>
          <span style={styles.stepBadge}>Explain → Quiz → Code</span>
        </div>
      </header>

      <main style={styles.main}>
        {/* Loading */}
        {loading && (
          <div style={styles.loadingWrap}>
            <div style={styles.spinner} />
            <p style={styles.loadingText}>Generating your lesson…</p>
          </div>
        )}

        {/* Error */}
        {error && <div style={styles.errorBox}>⚠ {error}</div>}

        {/* Topic title */}
        {topic && !loading && (
          <div style={styles.titleBlock}>
            <p style={styles.topicLabel}>TOPIC</p>
            <h1 style={styles.topicTitle}>{topic.title}</h1>
          </div>
        )}

        {/* Main content */}
        {explanation && !loading && (
          <div style={styles.grid}>

            {/* ── Left: lesson explanation ── */}
            <article style={styles.lessonCard}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={mdComponents}
              >
                {explanation.content}
              </ReactMarkdown>
            </article>

            {/* ── Right: full example code + CTA ── */}
            <aside style={styles.sidebar}>
              {explanation.exampleCode && (
                <div style={styles.exCodeCard}>
                  {/* card header */}
                  <div style={styles.exCodeHeader}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <span style={{ ...styles.trafficDot, background: "#ff5f57" }} />
                      <span style={{ ...styles.trafficDot, background: "#febc2e" }} />
                      <span style={{ ...styles.trafficDot, background: "#28c840" }} />
                    </div>
                    <span style={styles.exCodeLabel}>Full Example</span>
                    <button style={styles.exCopyBtn} onClick={copyExampleCode} title="Copy">
                      {codeCopied ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                      )}
                    </button>
                  </div>
                  {/* code body */}
                  <div style={styles.exCodeBody}>
                    <pre style={styles.exCodePre}><code>{explanation.exampleCode}</code></pre>
                  </div>
                </div>
              )}

              <button
                style={styles.ctaBtn}
                onClick={() => navigate(`/topics/${topicId}/quiz`)}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.opacity = "0.88")}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.opacity = "1")}
              >
                Continue to Quiz →
              </button>
            </aside>
          </div>
        )}
      </main>

      {/* Spinner animation */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

/* ═══════════════════════ INLINE STYLES ════════════════════════ */
const styles: Record<string, React.CSSProperties> = {
  /* Page */
  page: {
    minHeight: "100vh",
    background: "#1a1a1a",
    color: "#e2e8f0",
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
  },

  /* Header */
  header: {
    borderBottom: "1px solid #2d2d2d",
    background: "#1a1a1a",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  headerInner: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "12px 32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    background: "none",
    border: "none",
    color: "#94a3b8",
    fontSize: 13,
    cursor: "pointer",
    padding: 0,
    transition: "color 0.2s",
  },
  stepBadge: {
    fontSize: 12,
    color: "#64748b",
    letterSpacing: "0.03em",
  },

  /* Main */
  main: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "32px 32px 64px",
    display: "flex",
    flexDirection: "column" as const,
    gap: 24,
  },

  /* Loading */
  loadingWrap: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    gap: 14,
    padding: "80px 0",
  },
  spinner: {
    width: 32,
    height: 32,
    border: "3px solid #2d2d2d",
    borderTopColor: "#3b82f6",
    borderRadius: "50%",
    animation: "spin 0.75s linear infinite",
  },
  loadingText: {
    fontSize: 14,
    color: "#64748b",
    margin: 0,
  },

  /* Error */
  errorBox: {
    background: "rgba(239,68,68,0.08)",
    border: "1px solid rgba(239,68,68,0.3)",
    borderRadius: 8,
    padding: "12px 16px",
    color: "#fca5a5",
    fontSize: 13,
  },

  /* Topic title block */
  titleBlock: {
    marginBottom: 4,
  },
  topicLabel: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.12em",
    color: "#64748b",
    textTransform: "uppercase" as const,
    margin: "0 0 6px",
  },
  topicTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: "#f1f5f9",
    margin: 0,
    lineHeight: 1.3,
  },

  /* Grid */
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 380px",
    gap: 24,
    alignItems: "start",
  },

  /* Lesson card */
  lessonCard: {
    background: "#242424",
    border: "1px solid #2d2d2d",
    borderRadius: 12,
    padding: "32px 36px",
  },

  /* ── Markdown element styles ── */
  h1: {
    fontSize: 22,
    fontWeight: 700,
    color: "#f1f5f9",
    margin: "0 0 20px",
    lineHeight: 1.3,
  },
  h2Wrap: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    margin: "28px 0 10px",
  },
  numBadge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 24,
    height: 24,
    borderRadius: 5,
    background: "#2563eb",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    flexShrink: 0,
  },
  h2: {
    fontSize: 17,
    fontWeight: 700,
    color: "#f1f5f9",
    margin: 0,
  },
  h3: {
    fontSize: 14,
    fontWeight: 600,
    color: "#94a3b8",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
    margin: "20px 0 8px",
  },
  p: {
    fontSize: 14.5,
    lineHeight: 1.8,
    color: "#cbd5e1",
    margin: "0 0 14px",
  },
  strong: {
    color: "#f1f5f9",
    fontWeight: 600,
  },
  em: {
    color: "#e2d9f3",
    fontStyle: "italic" as const,
  },
  ul: {
    listStyle: "none",
    padding: 0,
    margin: "0 0 16px",
    display: "flex",
    flexDirection: "column" as const,
    gap: 5,
  },
  ol: {
    listStyle: "none",
    padding: 0,
    margin: "0 0 16px",
    display: "flex",
    flexDirection: "column" as const,
    gap: 5,
  },
  li: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    fontSize: 14.5,
    lineHeight: 1.75,
    color: "#cbd5e1",
  },
  liDot: {
    color: "#94a3b8",
    fontSize: 16,
    flexShrink: 0,
    lineHeight: "1.75",
  },
  inlineCode: {
    background: "#2d2d2d",
    color: "#a5b4fc",
    fontFamily: "'Fira Code', 'Cascadia Code', monospace",
    fontSize: 12.5,
    padding: "2px 6px",
    borderRadius: 4,
    border: "1px solid #3d3d3d",
  },
  /* code block inside markdown */
  codeWrap: {
    position: "relative" as const,
    background: "#111111",
    border: "1px solid #2d2d2d",
    borderRadius: 8,
    margin: "10px 0 16px",
    overflow: "hidden",
  },
  copyBtn: {
    position: "absolute" as const,
    top: 10,
    right: 10,
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 4,
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
  },
  codePre: {
    margin: 0,
    padding: "16px 18px",
    overflowX: "auto" as const,
    fontFamily: "'Fira Code','Cascadia Code', monospace",
    fontSize: 12.5,
    color: "#a5d6ff",
    lineHeight: 1.75,
    whiteSpace: "pre" as const,
  },
  blockquote: {
    borderLeft: "3px solid #3b82f6",
    background: "rgba(59,130,246,0.07)",
    margin: "12px 0",
    padding: "10px 16px",
    borderRadius: "0 6px 6px 0",
    color: "#93c5fd",
    fontStyle: "italic" as const,
    fontSize: 14,
  },
  hr: {
    border: "none",
    borderTop: "1px solid #2d2d2d",
    margin: "24px 0",
  },

  /* ── Sidebar ── */
  sidebar: {
    display: "flex",
    flexDirection: "column" as const,
    gap: 16,
    position: "sticky" as const,
    top: 70,
  },

  /* Example code card (sidebar) */
  exCodeCard: {
    background: "#111111",
    border: "1px solid #2d2d2d",
    borderRadius: 10,
    overflow: "hidden",
  },
  exCodeHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 14px",
    borderBottom: "1px solid #2d2d2d",
    background: "#181818",
  },
  trafficDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    display: "inline-block",
  },
  exCodeLabel: {
    fontSize: 11,
    fontWeight: 600,
    color: "#64748b",
    textTransform: "uppercase" as const,
    letterSpacing: "0.07em",
  },
  exCopyBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 2,
    display: "flex",
    alignItems: "center",
  },
  exCodeBody: {
    padding: "14px 16px",
    overflowX: "auto" as const,
    maxHeight: 480,
    overflowY: "auto" as const,
  },
  exCodePre: {
    margin: 0,
    fontFamily: "'Fira Code','Cascadia Code', monospace",
    fontSize: 12,
    color: "#a5d6ff",
    lineHeight: 1.75,
    whiteSpace: "pre-wrap" as const,
    wordBreak: "break-word" as const,
  },

  /* CTA */
  ctaBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: 10,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
    letterSpacing: "0.03em",
    transition: "opacity 0.2s",
  },
};
