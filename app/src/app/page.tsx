'use client';

import { FormEvent, useState } from "react";
import type {
  ScenePlan,
  MusicTrack,
  GeneratedMetadata,
  VideoAssemblyResult,
} from "@/types";

type RequestState = {
  topic: string;
  targetDuration: number;
  format: "youtube_short" | "landscape";
  outputFrequency: "single" | "daily" | "weekly" | "monthly";
  upload: boolean;
};

type PipelineResponse = {
  scenes: ScenePlan[];
  music: MusicTrack | null;
  metadata: GeneratedMetadata;
  assembly: VideoAssemblyResult;
  videoId: string | null;
};

const defaultRequest: RequestState = {
  topic: "How wildfire smoke affects heart health",
  targetDuration: 45,
  format: "youtube_short",
  outputFrequency: "weekly",
  upload: false,
};

const formatOptions: { value: RequestState["format"]; label: string }[] = [
  { value: "youtube_short", label: "YouTube Short" },
  { value: "landscape", label: "Landscape" },
];

const frequencyOptions: RequestState["outputFrequency"][] = [
  "single",
  "daily",
  "weekly",
  "monthly",
];

export default function Home() {
  const [request, setRequest] = useState<RequestState>(defaultRequest);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PipelineResponse | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Pipeline failed");
      }
      setResult(payload.data as PipelineResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-12">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 sm:px-8">
        <header className="space-y-3">
          <h1 className="text-3xl font-semibold text-slate-900">
            Clean Air Shorts Automation
          </h1>
          <p className="max-w-3xl text-sm text-slate-600">
            Plan, assemble, and optionally upload short educational videos about air
            quality using only royalty-free media from official APIs. The agent applies
            compliance guardrails automatically—no scraping, no policy violations.
          </p>
        </header>

        <section className="grid gap-10 lg:grid-cols-[360px,1fr]">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm"
          >
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-800">Topic</label>
              <textarea
                value={request.topic}
                onChange={(event) =>
                  setRequest((prev) => ({ ...prev, topic: event.target.value }))
                }
                rows={3}
                required
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-400"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <label className="text-sm font-medium text-slate-800">
                Target duration
              </label>
              <input
                type="number"
                min={30}
                max={90}
                value={request.targetDuration}
                onChange={(event) =>
                  setRequest((prev) => ({
                    ...prev,
                    targetDuration: Number(event.target.value),
                  }))
                }
                className="w-24 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-sm text-slate-800 focus:border-slate-400"
              />
              <span className="text-sm text-slate-500">seconds</span>
            </div>

            <div className="grid gap-2">
              <span className="text-sm font-medium text-slate-800">Format</span>
              <div className="flex gap-2">
                {formatOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      setRequest((prev) => ({ ...prev, format: option.value }))
                    }
                    className={`flex-1 rounded-lg border px-3 py-2 text-sm ${
                      request.format === option.value
                        ? "border-slate-800 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <span className="text-sm font-medium text-slate-800">Output cadence</span>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {frequencyOptions.map((frequency) => (
                  <button
                    key={frequency}
                    type="button"
                    onClick={() =>
                      setRequest((prev) => ({
                        ...prev,
                        outputFrequency: frequency as RequestState["outputFrequency"],
                      }))
                    }
                    className={`rounded-lg border px-3 py-2 capitalize ${
                      request.outputFrequency === frequency
                        ? "border-slate-800 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {frequency}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              <span>Upload to YouTube after rendering</span>
              <input
                type="checkbox"
                checked={request.upload}
                onChange={(event) =>
                  setRequest((prev) => ({ ...prev, upload: event.target.checked }))
                }
                className="h-4 w-4 rounded border border-slate-400 text-slate-900 focus:ring-slate-600"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
            >
              {submitting ? "Generating..." : "Generate video"}
            </button>

            <p className="text-xs text-slate-500">
              The agent respects all data provider and platform policies. If compliant media
              is unavailable, the run aborts automatically.
            </p>
          </form>

          <section className="flex flex-col gap-4">
            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            ) : null}

            {submitting ? (
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                <span className="h-3 w-3 animate-pulse rounded-full bg-emerald-600" />
                Running policy-compliant pipeline…
              </div>
            ) : null}

            {result ? (
              <div className="grid gap-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-slate-900">Scene plan</h2>
                  <ul className="mt-4 space-y-4 text-sm text-slate-700">
                    {result.scenes.map((scene: ScenePlan, index: number) => (
                      <li key={scene.id} className="rounded-lg bg-slate-50 p-3">
                        <p className="font-medium text-slate-900">
                          {index + 1}. {scene.headline}{" "}
                          <span className="text-xs text-slate-500">({scene.duration}s)</span>
                        </p>
                        <p className="mt-1 text-slate-600">{scene.narration}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-slate-900">Metadata</h2>
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>
                      <span className="font-medium text-slate-800">Title:</span>{" "}
                      {result.metadata.title}
                    </p>
                    <div>
                      <span className="font-medium text-slate-800">Description</span>
                      <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                        {result.metadata.description}
                      </pre>
                    </div>
                    <p>
                      <span className="font-medium text-slate-800">Tags:</span>{" "}
                      {result.metadata.tags.join(", ")}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
                  <h2 className="text-lg font-semibold text-slate-900">Assembly output</h2>
                  <ul className="mt-3 space-y-2">
                    <li>
                      <span className="font-medium text-slate-800">Video file:</span>{" "}
                      {result.assembly.outputPath}
                    </li>
                    <li>
                      <span className="font-medium text-slate-800">Duration:</span>{" "}
                      {result.assembly.duration}s
                    </li>
                    <li>
                      <span className="font-medium text-slate-800">Size:</span>{" "}
                      {(result.assembly.size / (1024 * 1024)).toFixed(2)} MB
                    </li>
                    {result.videoId ? (
                      <li>
                        <span className="font-medium text-slate-800">YouTube video ID:</span>{" "}
                        {result.videoId}
                      </li>
                    ) : (
                      <li>
                        <span className="font-medium text-slate-800">Status:</span> Ready for
                        manual review before upload.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
                Ready when you are. Provide a topic and the agent will plan scenes, gather
                licensed visuals, assemble the cut with transitions and overlays, generate
                metadata, and optionally upload privately to YouTube.
              </div>
            )}
          </section>
        </section>
      </main>
    </div>
  );
}
