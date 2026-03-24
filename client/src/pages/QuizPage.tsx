import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../apiClient";

type QuizQuestion = {
  id: string;
  questionText: string;
  optionsJson: string[] | any;
};

type Quiz = {
  id: string;
  title: string;
  questions: QuizQuestion[];
};

type SubmissionResult = {
  id: string;
  score: number;
  passed: boolean;
};

export const QuizPage: React.FC = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!topicId) return;
      setLoading(true);
      setError(null);
      try {
        const q = await apiFetch<Quiz>(`/topics/${topicId}/quiz`);
        setQuiz(q);
      } catch (err: any) {
        setError(err.message || "Failed to load quiz");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [topicId]);

  const handleSubmit = async () => {
    if (!quiz) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        quizId: quiz.id,
        userAnswers: answers,
      };
      const res = await apiFetch<SubmissionResult>("/submissions/quizzes", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  const optionsFor = (q: QuizQuestion): string[] => {
    if (Array.isArray(q.optionsJson)) return q.optionsJson;
    return [];
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800">
        <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between">
          <button
            className="text-xs text-slate-300 hover:text-slate-100"
            onClick={() => navigate(`/topics/${topicId}`)}
          >
            ← Back to topic
          </button>
          <span className="text-xs text-slate-500">
            Step 2 · Quiz → Coding
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 space-y-4">
        {loading && <p className="text-sm text-slate-300">Loading quiz...</p>}
        {error && (
          <div className="rounded-md bg-red-500/10 border border-red-500/40 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}

        {quiz && (
          <div className="space-y-4">
            <h1 className="text-xl font-semibold mb-2">{quiz.title}</h1>
            <div className="space-y-4">
              {quiz.questions.map((q, index) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <p className="text-sm font-medium mb-2">
                    Q{index + 1}. {q.questionText}
                  </p>
                  <div className="space-y-1">
                    {optionsFor(q).map((opt, i) => (
                      <label
                        key={i}
                        className="flex items-center gap-2 text-sm text-slate-200"
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={opt}
                          checked={answers[q.id] === opt}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                          }
                          className="h-3 w-3 accent-emerald-500"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {!result && (
              <button
                className="mt-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit quiz"}
              </button>
            )}

            {result && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-sm">
                <p>
                  Score:{" "}
                  <span className="font-semibold text-emerald-300">
                    {Math.round(result.score)}%
                  </span>
                </p>
                <p>
                  Status:{" "}
                  <span
                    className={
                      result.passed ? "text-emerald-300" : "text-amber-300"
                    }
                  >
                    {result.passed ? "Passed" : "Needs review"}
                  </span>
                </p>
                <div className="flex gap-2 pt-2">
                  {!result.passed && (
                    <button
                      className="rounded-md border border-slate-700 px-3 py-1 text-xs hover:bg-slate-800"
                      onClick={() => {
                        setResult(null);
                        setAnswers({});
                      }}
                    >
                      Retry quiz
                    </button>
                  )}
                  <button
                    className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                    onClick={() => navigate(`/topics/${topicId}/coding`)}
                  >
                    Continue to coding practice
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

