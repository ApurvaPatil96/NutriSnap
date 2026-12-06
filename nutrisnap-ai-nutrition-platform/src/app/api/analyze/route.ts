import { NextResponse } from "next/server";
import { getFoodRows } from "@/lib/seed";
import { analyzeImageBuffer } from "@/lib/classifier";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * POST /api/analyze
 * multipart/form-data with a single `image` file.
 * Returns the recognised food, the confidence score, runner-up guesses and the
 * nutrition values from the reference food database.
 */
export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image was uploaded. Please attach a food photo." },
        { status: 400 },
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload a JPG, PNG or WEBP image." },
        { status: 400 },
      );
    }

    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image is too large (max 8 MB)." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await analyzeImageBuffer(buffer);

    const keys = [result.prediction.key, ...result.alternatives.map((a) => a.key)];
    const rows = await getFoodRows(Array.from(new Set(keys)));
    const rowMap = new Map(rows.map((row) => [row.key, row]));

    const nutrition = (key: string) => {
      const row = rowMap.get(key);
      if (!row) return null;
      return {
        key: row.key,
        name: row.name,
        emoji: row.emoji,
        category: row.category,
        per100g: {
          calories: row.calories,
          protein: row.protein,
          carbs: row.carbs,
          fat: row.fat,
        },
        defaultGrams: row.defaultGrams,
      };
    };

    return NextResponse.json({
      prediction: result.prediction,
      nutrition: nutrition(result.prediction.key),
      alternatives: result.alternatives
        .map((alt) => nutrition(alt.key))
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
        .map((entry) => {
          const alt = result.alternatives.find((a) => a.key === entry.key);
          return { ...entry, confidence: alt?.confidence ?? 0 };
        }),
      imageInfo: {
        width: result.features.width,
        height: result.features.height,
        dominantColors: result.features.dominant.map((d) => d.hex),
        saturation: Number(result.features.saturation.toFixed(1)),
        brightness: Number(result.features.brightness.toFixed(1)),
        texture: Number(result.features.texture.toFixed(2)),
      },
    });
  } catch (error) {
    console.error("analyze failed", error);
    const message =
      error instanceof Error && error.message.includes("dimensions")
        ? "That file could not be decoded as an image."
        : "Analysis failed. Please try another photo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
