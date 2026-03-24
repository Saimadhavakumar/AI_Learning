import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../apiClient";

export const ProjectPage: React.FC = () => {
    const { topicId } = useParams<{ topicId: string }>();
    const navigate = useNavigate();

    const [project, setProject] = useState<any>(null);
    const [repoUrl, setRepoUrl] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<any>(null);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                setLoading(true);
                const data = await apiFetch(`/topics/${topicId}/project`, {
                    method: "GET",
                });
                setProject(data);
            } catch (err: any) {
                setError(err.message || "Failed to load project");
            } finally {
                setLoading(false);
            }
        };
        if (topicId) {
            fetchProject();
        }
    }, [topicId]);

    const handleSubmit = async () => {
        if (!repoUrl) {
            setError("Please provide a repository URL.");
            return;
        }
        try {
            setSubmitting(true);
            setError(null);
            const res = await apiFetch("/submissions/projects", {
                method: "POST",
                body: JSON.stringify({
                    projectId: project.id,
                    repoUrl,
                }),
            });
            setFeedback(res);
        } catch (err: any) {
            setError(err.message || "Failed to submit project");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-50">
                <div className="text-center">
                    <div className="border-t-emerald-500 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-slate-700"></div>
                    <p className="mt-4 text-sm text-slate-400">
                        Generating your custom AI project challenge...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 py-10 px-4">
            <div className="mx-auto max-w-4xl space-y-6">
                <button
                    onClick={() => navigate(-1)}
                    className="text-emerald-400 hover:text-emerald-300 text-sm flex items-center gap-1"
                >
                    ← Back
                </button>

                {error && (
                    <div className="rounded-md bg-red-500/10 border border-red-500/40 p-4 text-sm text-red-200">
                        {error}
                    </div>
                )}

                {project && !feedback && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                                {project.title}
                            </h1>
                            <p className="mt-2 text-slate-300">
                                Difficulty: {project.difficulty}
                            </p>
                        </div>

                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 text-sm text-slate-300 leading-relaxed">
                            <h2 className="text-emerald-400 font-semibold mb-2">
                                Description
                            </h2>
                            {project.description}
                        </div>

                        {project.requirements && project.requirements.length > 0 && (
                            <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 text-sm text-slate-300 leading-relaxed">
                                <h2 className="text-emerald-400 font-semibold mb-2">
                                    Requirements
                                </h2>
                                <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
                                    {project.requirements.map((req: string, i: number) => (
                                        <li key={i}>{req}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="pt-4 border-t border-slate-800">
                            <h3 className="text-lg font-semibold text-slate-100 mb-2">
                                Submit Your Final Solution
                            </h3>
                            <p className="text-sm text-slate-400 mb-4">
                                Host your solution in a public repository (like GitHub) and
                                provide the link below. The AI mentor will automatically review
                                your code and grade it based on the requirements!
                            </p>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <input
                                    type="url"
                                    placeholder="https://github.com/yourusername/project"
                                    value={repoUrl}
                                    onChange={(e) => setRepoUrl(e.target.value)}
                                    className="w-full rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                                />
                                <button
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="inline-flex shrink-0 items-center justify-center rounded-md bg-emerald-500 px-6 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
                                >
                                    {submitting ? "Reviewing..." : "Submit for Code Review"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {feedback && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5">
                        <h2 className="text-2xl font-bold text-slate-100">AI Code Review Feedback</h2>

                        <div className="flex items-center gap-4">
                            <div className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 rounded-lg text-emerald-400">
                                <span className="block text-xs uppercase tracking-wider font-semibold opacity-70 mb-1">Status</span>
                                <span className="text-lg font-bold">{feedback.status}</span>
                            </div>
                            <div className="bg-cyan-500/10 border border-cyan-500/20 px-4 py-3 rounded-lg text-cyan-400">
                                <span className="block text-xs uppercase tracking-wider font-semibold opacity-70 mb-1">AI Score</span>
                                <span className="text-lg font-bold">{feedback.aiScore ?? "N/A"}%</span>
                            </div>
                        </div>

                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-5">
                            <h3 className="text-emerald-400 font-semibold mb-3">Detailed Feedback</h3>
                            {feedback.feedback && Array.isArray(feedback.feedback) ? (
                                <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
                                    {feedback.feedback.map((item: any, i: number) => (
                                        <li key={i}>{item.note || item}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-slate-300 text-sm whitespace-pre-wrap">
                                    {typeof feedback.feedback === 'object' ? JSON.stringify(feedback.feedback) : feedback.feedback || "Good job!"}
                                </p>
                            )}
                        </div>

                        <button
                            onClick={() => navigate("/dashboard")}
                            className="mt-6 w-full rounded-md bg-emerald-500 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
