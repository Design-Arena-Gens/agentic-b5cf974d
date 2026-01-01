export type VideoFormat = "youtube_short" | "landscape";

export interface VideoRequest {
  topic: string;
  targetDuration: number;
  format: VideoFormat;
  outputFrequency: "single" | "daily" | "weekly" | "monthly";
}

export interface ScenePlan {
  id: string;
  order: number;
  headline: string;
  narration: string;
  keywords: string[];
  duration: number;
}

export interface MediaAsset {
  id: string;
  provider: "pixabay" | "pexels";
  url: string;
  previewUrl: string;
  duration: number;
  width: number;
  height: number;
  fps: number;
  keywords: string[];
  license: string;
  user: string;
  sourcePage: string;
  orientation: "portrait" | "landscape";
}

export interface ClipScore {
  asset: MediaAsset;
  score: number;
  reasons: string[];
}

export interface SelectedClip {
  sceneId: string;
  plan: ScenePlan;
  asset: MediaAsset;
  startTime: number;
  endTime: number;
}

export interface MusicTrack {
  id: string;
  title: string;
  path: string;
  source: string;
  sourceUrl: string;
  license: string;
  moods: string[];
  bpm: number;
  duration: number;
}

export interface GeneratedMetadata {
  title: string;
  description: string;
  tags: string[];
  visibility: "private" | "public" | "unlisted";
}

export interface AssetLicenseRecord {
  assetId: string;
  provider: MediaAsset["provider"] | "music";
  license: string;
  sourcePage: string;
  downloadedAt: string;
  usedInVideoId: string;
  additionalNotes?: string;
}

export interface VideoAssemblyResult {
  outputPath: string;
  thumbnailPath: string | null;
  duration: number;
  size: number;
}

export interface PipelineResult {
  request: VideoRequest;
  scenes: ScenePlan[];
  selectedClips: SelectedClip[];
  music: MusicTrack | null;
  metadata: GeneratedMetadata;
  assembly: VideoAssemblyResult;
  videoId: string | null;
}
