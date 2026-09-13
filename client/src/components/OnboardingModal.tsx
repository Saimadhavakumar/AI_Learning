import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../apiClient";

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [subject, setSubject] = useState("");
  const [durationDays, setDurationDays] = useState(30);
  const [goal, setGoal] = useState("LEARN_FROM_SCRATCH");
  const [declaredLevel, setDeclaredLevel] = useState("COMPLETE_BEGINNER");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleNext = () => {
    if (step === 1 && !subject.trim()) return;
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (runDiagnostic: boolean) => {
    try {
      setLoading(true);
      setError(null);

      // 1. Save Learner Profile
      await apiFetch("/learning/profile", {
        method: "POST",
        body: JSON.stringify({
          subject,
          durationDays,
          goal,
          declaredLevel,
        }),
      });

      if (runDiagnostic) {
        // Generate diagnostic and navigate to Diagnostic page
        const res = await apiFetch<any>("/learning/diagnostic/generate", {
          method: "POST",
          body: JSON.stringify({ subject }),
        });
        onSuccess();
        navigate(`/diagnostic/${res.data.id}`);
      } else {
        // Enroll in custom track immediately
        await apiFetch("/tracks/custom-enroll", {
          method: "POST",
          body: JSON.stringify({
            title: subject,
            durationInDays: durationDays,
            goal,
            level: declaredLevel,
          }),
        });
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || "Failed to initialize learning plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              Step {step} of 4
            </span>
            <h2 className="text-xl font-bold text-slate-100">
              Personalize Your AI Learning Plan
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Step 1: Subject */}
        {step === 1 && (
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-200">
              What topic or technology do you want to learn?
            </label>
            <input
              type="text"
              placeholder="e.g. Python Programming, Machine Learning, Data Structures & Algorithms, React"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              autoFocus
            />
          </div>
        )}

        {/* Step 2: Duration */}
        {step === 2 && (
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-200">
              How many days do you want to commit?
            </label>
            <div className="grid grid-cols-4 gap-3">
              {[15, 30, 60, 90].map((days) => (
                <button
                  key={days}
                  onClick={() => setDurationDays(days)}
                  className={`rounded-xl border p-4 text-center text-sm font-bold transition-all ${
                    durationDays === days
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-500/10"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Learning Goal */}
        {step === 3 && (
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-200">
              What is your primary learning goal?
            </label>
            <div className="grid gap-2.5 max-h-[300px] overflow-y-auto pr-1">
              {[
                {
                  id: "LEARN_FROM_SCRATCH",
                  title: "Learn from Scratch",
                  desc: "Start from absolute basics (includes environment setup, syntax, fundamentals).",
                },
                {
                  id: "JOB_READY",
                  title: "Become Job Ready",
                  desc: "Focus on practical development, real-world workflows, and portfolio projects.",
                },
                {
                  id: "PLACEMENT_PREPARATION",
                  title: "Placement Preparation",
                  desc: "Fast revision, DSA, competitive coding, and campus placement interviews.",
                },
                {
                  id: "INTERVIEW_PREPARATION",
                  title: "Interview Preparation",
                  desc: "System design, conceptual questions, coding edge-cases, and mock interviews.",
                },
                {
                  id: "BUILD_PROJECTS",
                  title: "Build Projects",
                  desc: "Project architecture, milestones, coding, testing, and GitHub deployment.",
                },
                {
                  id: "MASTER_AND_REVISE",
                  title: "Master & Revise",
                  desc: "Focus on knowledge gaps, difficult concepts, and spaced revision.",
                },
              ].map((g) => (
                <div
                  key={g.id}
                  onClick={() => setGoal(g.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                    goal === g.id
                      ? "border-emerald-500 bg-emerald-500/10 shadow-md shadow-emerald-500/10"
                      : "border-slate-800 bg-slate-950 hover:border-slate-700"
                  }`}
                >
                  <h4 className="text-sm font-bold text-slate-200">{g.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Current Level & Strategy */}
        {step === 4 && (
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-200">
              What is your current level in {subject}?
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "COMPLETE_BEGINNER", title: "Complete Beginner", desc: "No prior experience" },
                { id: "BASIC", title: "Basic Knowledge", desc: "Know syntax & basic logic" },
                { id: "INTERMEDIATE", title: "Intermediate", desc: "Built small scripts/apps" },
                { id: "ADVANCED", title: "Advanced", desc: "Looking to polish & master" },
              ].map((lvl) => (
                <div
                  key={lvl.id}
                  onClick={() => setDeclaredLevel(lvl.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                    declaredLevel === lvl.id
                      ? "border-emerald-500 bg-emerald-500/10 shadow-md shadow-emerald-500/10"
                      : "border-slate-800 bg-slate-950 hover:border-slate-700"
                  }`}
                >
                  <h4 className="text-sm font-bold text-slate-200">{lvl.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{lvl.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          {step > 1 ? (
            <button
              onClick={handleBack}
              disabled={loading}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition"
            >
              Back
            </button>
          ) : <div />}

          {step < 4 ? (
            <button
              onClick={handleNext}
              disabled={!subject.trim()}
              className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
            >
              Next Step →
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSubmit(true)}
                disabled={loading}
                className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-bold text-cyan-400 hover:bg-cyan-500/20 transition"
              >
                Take Diagnostic Test
              </button>
              <button
                onClick={() => handleSubmit(false)}
                disabled={loading}
                className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
              >
                {loading ? "Generating Plan..." : "Generate Learning Plan"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
