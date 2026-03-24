import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../apiClient";

type Track = {
  id: string;
  title: string;
  description?: string | null;
};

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

  const [customTopic, setCustomTopic] = useState("");
  const [customDays, setCustomDays] = useState("30");
  const [isPlacementPrep, setIsPlacementPrep] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedRoadmap, setSelectedRoadmap] = useState<any>(null);

  const userName = localStorage.getItem("userName") || "Learner";

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null);
        setLoading(true);

        const task = await apiFetch<TodayTask | { message: string }>(
          "/tasks/today",
          { method: "GET" }
        );

        if ("dayNumber" in task) {
          setTodayTask(task);
        } else {
          setTodayTask(null);
        }

        const progressDataRaw = await apiFetch<any>("/progress", {
          method: "GET"
        });
        setProgressData(progressDataRaw);

      } catch (err: any) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">AI Learning Assistant</h1>
            <p className="text-xs text-slate-400">
              Personalized coding roadmaps, quizzes, and practice.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-300">Hi, {userName}</span>
            <button
              onClick={() => navigate("/chat")}
              className="rounded-md bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs text-emerald-400 hover:bg-emerald-500/20 transition flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" /></svg>
              AI Mentor
            </button>
            <button
              onClick={handleLogout}
              className="rounded-md border border-slate-700 px-3 py-1 text-xs text-slate-200 hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        {loading && <p className="text-sm text-slate-300">Loading...</p>}
        {error && (
          <div className="rounded-md bg-red-500/10 border border-red-500/40 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}

        <section className="grid gap-6 md:grid-cols-[2fr,1.2fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-base font-semibold mb-1">
              Today&apos;s learning plan
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              We&apos;ll guide you step-by-step: explanation → quiz → coding
              practice.
            </p>

            {todayTask ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4">
                <p className="text-xs font-medium text-emerald-300 mb-1">
                  Day {todayTask.dayNumber}
                </p>
                <h3 className="text-sm font-semibold mb-1">
                  {todayTask.title}
                </h3>
                {todayTask.description && (
                  <p className="text-xs text-slate-300 mb-3">
                    {todayTask.description}
                  </p>
                )}
                <p className="text-[11px] text-slate-400">
                  Status:{" "}
                  <span className="font-medium text-emerald-300">
                    {todayTask.status}
                  </span>
                </p>
                {todayTask.topic && (
                  <button
                    className="mt-3 inline-flex items-center rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                    onClick={() =>
                      navigate(`/topics/${todayTask.topic?.id}`)
                    }
                  >
                    Start with {todayTask.topic.title}
                  </button>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-300">
                You&apos;ve completed all scheduled tasks. Enroll in a new
                track or come back tomorrow for more!
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-base font-semibold mb-2 text-emerald-400">Your Progress Analytics</h2>
            {progressData && progressData.progress && progressData.progress.length > 0 ? (
              <div className="space-y-4">
                {progressData.progress.map((prog: any) => (
                  <div key={prog.id} className="rounded-lg bg-slate-900 p-4 border border-slate-700">
                    <h3 className="text-sm font-bold text-slate-100 mb-1">{prog.userTrack?.track?.title || "Track"}</h3>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="bg-slate-950 p-2 rounded text-center border border-slate-800">
                        <span className="block text-[10px] text-slate-400 uppercase tracking-widest">Day</span>
                        <span className="text-lg font-bold text-emerald-300">{prog.currentDay}</span>
                      </div>
                      <div className="bg-slate-950 p-2 rounded text-center border border-slate-800">
                        <span className="block text-[10px] text-slate-400 uppercase tracking-widest">Level</span>
                        <span className="text-xs font-bold text-cyan-300 mt-1 block">{prog.skillLevelAdjust}</span>
                      </div>
                    </div>
                    {prog.userTrack?.roadmap_json && (
                      <button
                        onClick={() => setSelectedRoadmap(prog.userTrack)}
                        className="mt-3 w-full rounded-md border border-slate-700 bg-slate-800 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                      >
                        View Full Roadmap
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Enroll in a track and complete tasks to start seeing your progress analytics here!</p>
            )}
          </div>

        </section>

        <section>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-xl">
            <h2 className="text-xl font-bold mb-3 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Create Custom Learning Track</h2>
            <p className="text-sm text-slate-400 mb-6">
              Enter any topic or technology you want to learn, and our AI will build a personalized step-by-step roadmap specifically tailored for you.
            </p>
            <div className="grid md:grid-cols-[1fr,150px,auto] gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wide">What do you want to learn?</label>
                <input
                  type="text"
                  placeholder="e.g. Next.js App Router, Python Data Science, Machine Learning..."
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 shadow-inner focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wide">Duration (Days)</label>
                <input
                  type="number"
                  placeholder="e.g. 30"
                  value={customDays}
                  onChange={(e) => setCustomDays(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 shadow-inner focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                  min={1}
                  max={100}
                />
              </div>
              <div className="col-span-full md:col-span-2 flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  id="placementPrep"
                  checked={isPlacementPrep}
                  onChange={(e) => setIsPlacementPrep(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-900"
                />
                <label htmlFor="placementPrep" className="text-xs text-slate-300 cursor-pointer">
                  Tailor for Placement & Interview Preparation (focus on competitive coding & interview questions)
                </label>
              </div>

              <div className="col-span-full md:col-auto mt-4 md:mt-0">
                <button
                  disabled={generating || !customTopic.trim()}
                  onClick={async () => {
                    try {
                      setGenerating(true);
                      await apiFetch("/tracks/custom-enroll", {
                        method: "POST",
                        body: JSON.stringify({
                          title: customTopic,
                          durationInDays: Number(customDays) || 30,
                          isPlacementPrep
                        }),
                      });
                      window.location.reload();
                    } catch (err: any) {
                      alert(err.message || "Failed to generate course roadmap");
                    } finally {
                      setGenerating(false);
                    }
                  }}
                  className="h-[46px] w-full items-center justify-center rounded-lg bg-emerald-500 px-6 font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
                >
                  {generating ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      Generating...
                    </span>
                  ) : "Generate Roadmap"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {selectedRoadmap && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 p-5 bg-slate-950">
                <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                  {selectedRoadmap.track?.title} <span className="text-slate-500 font-medium text-sm ml-2">Roadmap</span>
                </h2>
                <button
                  onClick={() => setSelectedRoadmap(null)}
                  className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                {(() => {
                  let globalTopicIndex = 0;
                  return selectedRoadmap.roadmap_json?.modules?.map((mod: any, i: number) => (
                    <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/50 p-5">
                      <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 text-sm">
                          {i + 1}
                        </span>
                        {mod.moduleTitle}
                      </h3>
                      <ul className="space-y-3 ml-11">
                        {mod.topics?.map((topic: any, j: number) => {
                          const task = selectedRoadmap.dailyTasks?.[globalTopicIndex];
                          globalTopicIndex++;
                          return (
                            <li key={j} className="text-sm text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-2 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800 transition">
                              <div className="flex items-center gap-3">
                                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${task?.status === "COMPLETED" ? "bg-emerald-500/20 text-emerald-400" :
                                    task?.status === "UNLOCKED" ? "bg-cyan-500/20 text-cyan-400" :
                                      "bg-slate-800 text-slate-400"
                                  }`}>
                                  D{task?.dayNumber || '?'}
                                </span>
                                <span className={`leading-snug ${task?.status === "COMPLETED" ? "line-through text-slate-500" : ""}`}>
                                  {topic.topicTitle}
                                </span>
                              </div>
                              {task?.topicId && (
                                <button
                                  onClick={() => {
                                    setSelectedRoadmap(null);
                                    navigate(`/topics/${task.topicId}`);
                                  }}
                                  className={`shrink-0 text-[10px] font-medium px-3 py-1.5 rounded transition-colors ${task.status === "COMPLETED"
                                      ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                      : task.status === "UNLOCKED"
                                        ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                                        : "border border-slate-700 text-slate-400 hover:text-white"
                                    }`}
                                >
                                  {task.status === "COMPLETED" ? "Review" : task.status === "UNLOCKED" ? "Start Now" : "Jump Ahead"}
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
    </div>
  );
};

