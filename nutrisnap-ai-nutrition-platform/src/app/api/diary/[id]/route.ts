import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { diaryEntries } from "@/db/schema";

export const dynamic = "force-dynamic";

/** DELETE /api/diary/:id — removes a saved meal from the diary. */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) {
      return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
    }

    const deleted = await db
      .delete(diaryEntries)
      .where(eq(diaryEntries.id, numericId))
      .returning({ id: diaryEntries.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Entry not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: numericId });
  } catch (error) {
    console.error("diary delete failed", error);
    return NextResponse.json(
      { error: "Could not delete the entry." },
      { status: 500 },
    );
  }
}
