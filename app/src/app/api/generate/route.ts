import { NextResponse } from "next/server";
import { z } from "zod";
import { runPipeline } from "@/lib/pipeline";

const requestSchema = z.object({
  topic: z.string().min(3),
  targetDuration: z.number().min(30).max(90),
  format: z.enum(["youtube_short", "landscape"]),
  outputFrequency: z.enum(["single", "daily", "weekly", "monthly"]),
  upload: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = requestSchema.parse(json);

    const result = await runPipeline(parsed, { upload: parsed.upload });

    return NextResponse.json(
      {
        ok: true,
        data: {
          scenes: result.scenes,
          music: result.music,
          metadata: result.metadata,
          assembly: result.assembly,
          videoId: result.videoId,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { ok: false, error: "Invalid request payload", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Pipeline failed unexpectedly.",
      },
      { status: 422 }
    );
  }
}
