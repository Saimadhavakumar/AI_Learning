import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../apiClient";
import { OnboardingModal } from "../components/OnboardingModal";

type TodayTask = {
  id: string;
  dayNumber: number;
  title: string;
  description?: string | null;
  status: string;
  topic?: {
    id: string;
    title: string;
  } | null;
};

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [todayTask, setTodayTask] = useState<TodayTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progressData, setProgressData] = useState<any>(null);
  const [nextAction, setNextAction] = useState<any>(null);
  const [masterySummary, setMasterySummary] = useState<any>(null);
  const [learnerProfile, setLearnerProfile] = useState<any>(null);

  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [selectedRoadmap, setSelectedRoadmap] = useState<any>(null);

  const userName = localStorage.getItem("userName") || "Learner";

  const fetchDashboardData = async () => {
    try {
      setError(null);
      setLoading(true);

      const task = await apiFetch<TodayTask | { message: string }>("/tasks/today", { method: "GET" });
      if ("dayNumber" in task) {
        setTodayTask(task);
      } else {
        setTodayTask(null);
      }

      const progressDataRaw = await apiFetch<any>("/progress", { method: "GET" });
      setProgressData(progressDataRaw);

      const profileRes = await apiFetch<any>("/learning/profile", { method: "GET" });
      setLearnerProfile(profileRes.data);

      const nextActionRes = await apiFetch<any>("/learning/next-action", { method: "GET" });
      setNextAction(nextActionRes.data);

      const masteryRes = await apiFetch<any>("/learning/mastery", { method: "GET" });
      setMasterySummary(masteryRes.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/40 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Adaptive AI Learning System
            </h1>
            <p className="text-xs text-slate-400">
              Personalized tutoring, baseline diagnostics & concept mastery
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-300 font-medium">Hi, {userName}</span>
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition flex items-center gap-1.5"
            >
              ✨ Personalize AI Plan
            </button>
            <button
              onClick={() => navigate("/chat")}
              className="rounded-lg bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20 transition flex items-center gap-1.5"
            >
              🤖 AI Tutor
            </button>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        {loading && <p className="text-xs text-slate-400">Loading personalized learning context...</p>}
        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Learner Profile Banner */}
        {learnerProfile && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                Active Learner Profile
              </span>
              <h2 className="text-base font-bold text-slate-100 mt-0.5">
                {learnerProfile.subject} ({learnerProfile.durationDays} Days)
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <span className="rounded font-mono text-[10px] bg-slate-800 border border-slate-700 px-2 py-0.5 text-cyan-300">
                  Goal: {learnerProfile.goal}
                </span>
                <span className="rounded font-mono text-[10px] bg-slate-800 border border-slate-700 px-2 py-0.5 text-emerald-300">
                  Level: {learnerProfile.declaredLevel}
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="shrink-0 rounded-xl bg-slate-800 border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
            >
              Update Goal & Level
            </button>
          </div>
        )}

        {/* Recommended Next Best Action Widget */}
        {nextAction && (
          <section className="rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/10 via-slate-900/80 to-cyan-500/10 p-6 shadow-xl space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Recommended Next Action
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-100">
              {nextAction.actionType.replace(/_/g, " ")}: {nextAction.topicTitle || ""}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              {nextAction.reason}
            </p>
            {nextAction.suggestedResourceUrl && (
              <button
                onClick={() => navigate(nextAction.suggestedResourceUrl)}
                className="mt-2 inline-flex items-center rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
              >
                Execute Action →
              </button>
            )}
          </section>
        )}

        {/* Main Grid: Today's Plan & Analytics */}
        <section className="grid gap-6 md:grid-cols-[2fr,1.2fr]">
          {/* Today's Learning Plan */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-100">
              Today&apos;s Learning Plan
            </h2>
            <p className="text-xs text-slate-400">
              Step-by-step adaptive progression: Lesson → Quiz → Coding → Mastery
            </p>

            {todayTask ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-3">
                <span className="text-xs font-bold text-emerald-400">
                  Day {todayTask.dayNumber}
                </span>
                <h3 className="text-sm font-bold text-slate-100">{todayTask.title}</h3>
                {todayTask.description && (
                  <p className="text-xs text-slate-300">{todayTask.description}</p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-400 font-mono">
                    Status: <span className="text-emerald-300 font-bold">{todayTask.status}</span>
                  </span>
                  {todayTask.topic && (
                    <button
                      className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
                      onClick={() => navigate(`/topics/${todayTask.topic?.id}`)}
                    >
                      Start Lesson
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 text-center space-y-3">
                <p className="text-xs text-slate-400">
                  No active task unlocked for today. Create a new personalized track!
                </p>
                <button
                  onClick={() => setIsOnboardingOpen(true)}
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Set New Goal
                </button>
              </div>
            )}
          </div>

          {/* Mastery & Weak Areas Analytics */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5">
            <h2 className="text-base font-bold text-emerald-400">
              Concept Mastery & Weak Areas
            </h2>

            {masterySummary?.weakTopics?.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider">
                  ⚠️ Weak Concepts Detected
                </h3>
                <div className="grid gap-2">
                  {masterySummary.weakTopics.map((w: any) => (
                    <div
                      key={w.topicId}
                      onClick={() => navigate(`/topics/${w.topicId}`)}
                      className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/5 p-2.5 flex items-center justify-between hover:border-red-500/40 transition"
                    >
                      <span className="text-xs font-medium text-red-200">{w.title}</span>
                      <span className="text-xs font-bold text-red-400">{w.score}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {masterySummary?.masteredTopics?.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  🏆 Mastered Concepts
                </h3>
                <div className="grid gap-2">
                  {masterySummary.masteredTopics.map((m: any) => (
                    <div
                      key={m.topicId}
                      className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2.5 flex items-center justify-between"
                    >
                      <span className="text-xs font-medium text-emerald-200">{m.title}</span>
                      <span className="text-xs font-bold text-emerald-400">{m.score}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Track Progress Overview */}
            {progressData?.progress?.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Active Tracks
                </h3>
                {progressData.progress.map((prog: any) => (
                  <div key={prog.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-100">
                        {prog.userTrack?.track?.title || "Track"}
                      </h4>
                      <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded">
                        Day {prog.currentDay}
                      </span>
                    </div>
                    {prog.userTrack?.roadmap_json && (
                      <button
                        onClick={() => setSelectedRoadmap(prog.userTrack)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
                      >
                        View Full Roadmap
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Roadmap Modal */}
        {selectedRoadmap && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 p-5 bg-slate-950">
                <h2 className="text-lg font-bold text-slate-100">
                  {selectedRoadmap.track?.title} <span className="text-slate-500 text-xs">Roadmap</span>
                </h2>
                <button
                  onClick={() => setSelectedRoadmap(null)}
                  className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {(() => {
                  let globalTopicIndex = 0;
                  return selectedRoadmap.roadmap_json?.modules?.map((mod: any, i: number) => (
                    <div key={i} className="rounded-xl border border-slate-800 bg-slate-950 p-5">
                      <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded bg-emerald-500/10 text-emerald-400 text-xs">
                          {i + 1}
                        </span>
                        {mod.moduleTitle}
                      </h3>
                      <ul className="space-y-2.5 ml-8">
                        {mod.topics?.map((topic: any, j: number) => {
                          const task = selectedRoadmap.dailyTasks?.[globalTopicIndex];
                          globalTopicIndex++;
                          return (
                            <li key={j} className="text-xs text-slate-400 flex items-center justify-between p-2 rounded-lg hover:bg-slate-900">
                              <span className="leading-snug">{topic.topicTitle}</span>
                              {task?.topicId && (
                                <button
                                  onClick={() => {
                                    setSelectedRoadmap(null);
                                    navigate(`/topics/${task.topicId}`);
                                  }}
                                  className="text-[10px] font-bold px-3 py-1 rounded bg-slate-800 text-slate-200 hover:bg-slate-700"
                                >
                                  Open
                                </button>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Onboarding Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onSuccess={() => {
          setIsOnboardingOpen(false);
          fetchDashboardData();
        }}
      />
    </div>
  );
};
