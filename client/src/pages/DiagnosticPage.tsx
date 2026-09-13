import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../apiClient";

export const DiagnosticPage: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        setLoading(true);
        const res = await apiFetch<any>(`/learning/diagnostic/${assessmentId}`);
        setAssessment(res.data);
      } catch (err: any) {
        setError(err.message || "Failed to load diagnostic assessment");
      } finally {
        setLoading(false);
      }
    };

    fetchAssessment();
  }, [assessmentId]);

  const handleOptionSelect = (questionId: string, option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError(null);
      const res = await apiFetch<any>("/learning/diagnostic/submit", {
        method: "POST",
        body: JSON.stringify({
          assessmentId,
          answers,
        }),
      });
      setResult(res.data);
    } catch (err: any) {
      setError(err.message || "Failed to submit assessment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartRoadmap = async () => {
    if (!assessment) return;
    try {
      setSubmitting(true);
      await apiFetch("/tracks/custom-enroll", {
        method: "POST",
        body: JSON.stringify({
          title: assessment.subject,
          durationInDays: 30,
        }),
      });
      navigate("/dashboard");
    } catch (err: any) {
      alert(err.message || "Failed to start learning track");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 text-sm">
        Generating Diagnostic Assessment...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="border-b border-slate-800 pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Diagnostic Assessment: {assessment?.subject}
            </h1>
            <p className="text-xs text-slate-400">
              Complete this quick check to let our AI map your baseline skills.
            </p>
          </div>
          <button
            onClick={() => navigate("/dashboard")}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
          >
            Skip Diagnostic
          </button>
        </header>

        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 text-xs text-red-300">
            {error}
          </div>
        )}

        {result ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-6 space-y-6 shadow-2xl">
            <div className="text-center space-y-2">
              <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400">
                Diagnostic Complete
              </span>
              <h2 className="text-2xl font-black text-slate-100">
                Baseline Overall Score: {Math.round(result.overallScore)}%
              </h2>
              <p className="text-xs text-slate-400">
                Inferred Skill Level:{" "}
                <span className="font-bold text-cyan-400">{result.inferredLevel}</span>
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-200">Concept Mastery Map:</h3>
              <div className="grid gap-3">
                {Object.entries(result.skillMap || {}).map(([concept, score]: any) => (
                  <div key={concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-300">{concept}</span>
                      <span className="font-bold text-emerald-400">{score}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-500"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartRoadmap}
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition"
            >
              {submitting ? "Building Personalized Roadmap..." : "Generate Personalized Learning Roadmap →"}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {assessment?.questions?.map((q: any, i: number) => (
              <div key={q.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-400">Question {i + 1}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-400 font-mono text-[10px]">
                    Concept: {q.concept}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100">{q.questionText}</h3>

                <div className="grid gap-2.5">
                  {Array.isArray(q.optionsJson) &&
                    q.optionsJson.map((opt: string) => {
                      const isSelected = answers[q.id] === opt;
                      return (
                        <div
                          key={opt}
                          onClick={() => handleOptionSelect(q.id, opt)}
                          className={`cursor-pointer rounded-xl border p-3.5 text-xs font-medium transition-all ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                              : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                          }`}
                        >
                          {opt}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}

            <button
              onClick={handleSubmit}
              disabled={submitting || Object.keys(answers).length < (assessment?.questions?.length || 1)}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
            >
              {submitting ? "Evaluating..." : "Submit Diagnostic Assessment"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
