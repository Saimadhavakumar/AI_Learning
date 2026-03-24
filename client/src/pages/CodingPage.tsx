import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../apiClient";

type CodingProblem = {
  id: string;
  title: string;
  description: string;
  constraints?: string | null;
  examplesJson: any;
};

type CodingSubmissionResult = {
  id: string;
  isPassed: boolean;
  feedback?: string | null;
};

export const CodingPage: React.FC = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();

  const [problem, setProblem] = useState<CodingProblem | null>(null);
  const [code, setCode] = useState("// Write your solution here\n");
  const [language, setLanguage] = useState("JavaScript");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CodingSubmissionResult | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!topicId) return;
      setLoading(true);
      setError(null);
      try {
        const problems = await apiFetch<CodingProblem[]>(
          `/topics/${topicId}/coding-problems`
        );
        setProblem(problems[0]);
      } catch (err: any) {
        setError(err.message || "Failed to load coding problem");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [topicId]);

  const handleSubmit = async () => {
    if (!problem) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<CodingSubmissionResult>("/submissions/coding", {
        method: "POST",
        body: JSON.stringify({
          problemId: problem.id,
          codeText: code,
          language,
        }),
      });
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to submit code");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <button
            className="text-xs text-slate-300 hover:text-slate-100"
            onClick={() => navigate(`/topics/${topicId}/quiz`)}
          >
            ← Back to quiz
          </button>
          <span className="text-xs text-slate-500">
            Step 3 · Coding practice
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 space-y-4">
        {loading && (
          <p className="text-sm text-slate-300">Loading coding problem...</p>
        )}
        {error && (
          <div className="rounded-md bg-red-500/10 border border-red-500/40 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}

        {problem && (
          <div className="grid gap-4 lg:grid-cols-[1.2fr,1.5fr]">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3 text-sm">
              <h1 className="text-base font-semibold mb-1">{problem.title}</h1>
              <p className="whitespace-pre-line text-slate-200">
                {problem.description}
              </p>
              {problem.constraints && (
                <div className="mt-2">
                  <p className="text-xs font-semibold text-slate-300 mb-1">
                    Constraints
                  </p>
                  <p className="whitespace-pre-line text-xs text-slate-300">
                    {problem.constraints}
                  </p>
                </div>
              )}
              {problem.examplesJson && Array.isArray(problem.examplesJson) && (
                <div className="mt-2 space-y-2">
                  <p className="text-xs font-semibold text-slate-300">
                    Examples
                  </p>
                  {problem.examplesJson.map((ex: any, idx: number) => (
                    <div
                      key={idx}
                      className="rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-[11px]"
                    >
                      <p>
                        <span className="font-semibold">Input:</span>{" "}
                        <code>{ex.input}</code>
                      </p>
                      <p>
                        <span className="font-semibold">Output:</span>{" "}
                        <code>{ex.output}</code>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-50"
                >
                  <option>JavaScript</option>
                  <option>TypeScript</option>
                  <option>Python</option>
                </select>
              </div>
              <textarea
                className="w-full h-64 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Evaluating..." : "Run and evaluate"}
              </button>

              {result && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-xs space-y-1">
                  <p>
                    Result:{" "}
                    <span
                      className={
                        result.isPassed ? "text-emerald-300" : "text-amber-300"
                      }
                    >
                      {result.isPassed ? "Passed" : "Needs improvement"}
                    </span>
                  </p>
                  {result.feedback && (
                    <p className="whitespace-pre-line text-slate-200">
                      {result.feedback}
                    </p>
                  )}
                  <button
                    className="mt-2 rounded-md border border-slate-700 px-3 py-1 text-[11px] hover:bg-slate-800"
                    onClick={() => setResult(null)}
                  >
                    Try another approach
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

