import { NextResponse } from "next/server";
import { hasOpenAiMealEnv } from "@/lib/env";
import { parseMealPhotoWithAi } from "@/lib/meal-ai";
import { mealPhotoRequestSchema } from "@/lib/validation";

// OpenAI vision calls for busy / layered plates (chaat, thali, salads with
// multiple toppings) regularly take 10-20 s. Vercel's default function limit
// is 10 s on Hobby / 15 s on Pro, which caused the function to die mid-call
// and the WebView to surface iOS's raw "Load failed" fetch error. 60 s
// leaves comfortable headroom while staying well under Vercel's 300 s cap.
export const maxDuration = 60;

export async function POST(request: Request) {
  const body = await request.json();
  const result = mealPhotoRequestSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid meal photo request." },
      { status: 400 },
    );
  }

  if (!hasOpenAiMealEnv()) {
    return NextResponse.json(
      { error: "Photo meal analysis is unavailable right now." },
      { status: 503 },
    );
  }

  try {
    const parsed = await parseMealPhotoWithAi(
      result.data.imageDataUrl,
      result.data.mealType,
      result.data.hintText,
    );

    return NextResponse.json({
      ...parsed,
      source: "ai-photo",
    });
  } catch (error) {
    console.error("AI meal photo analysis failed.", error);

    return NextResponse.json(
      { error: "We couldn't understand that meal photo yet." },
      { status: 500 },
    );
  }
}
