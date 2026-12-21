import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const STATUS = ["plan_to_watch", "watching", "completed", "on_hold", "dropped"] as const;

const schema = z.object({
  animeId: z.number().int().positive(),
  animeTitle: z.string().min(1).max(300),
  animeImage: z.string().url().nullable().optional(),
  animeEpisodes: z.number().int().positive().nullable().optional(),
  status: z.enum(STATUS),
  progress: z.number().int().min(0).max(20000).optional(),
});

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const animeId = searchParams.get("animeId");
  if (animeId) {
    const entry = await prisma.listEntry.findUnique({
      where: { userId_animeId: { userId: user.id, animeId: Number(animeId) } },
    });
    return NextResponse.json({ entry });
  }
  const entries = await prisma.listEntry.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data tidak valid" }, { status: 400 });
  const { animeId, animeTitle, animeImage, animeEpisodes, status } = parsed.data;
  let progress = parsed.data.progress ?? 0;
  if (animeEpisodes != null) progress = Math.min(progress, animeEpisodes);
  if (status === "completed" && animeEpisodes != null) progress = animeEpisodes;
  if (status === "plan_to_watch") progress = 0;

  const entry = await prisma.listEntry.upsert({
    where: { userId_animeId: { userId: user.id, animeId } },
    update: { animeTitle, animeImage: animeImage ?? null, animeEpisodes: animeEpisodes ?? null, status, progress },
    create: { userId: user.id, animeId, animeTitle, animeImage: animeImage ?? null, animeEpisodes: animeEpisodes ?? null, status, progress },
  });
  return NextResponse.json({ entry });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = z.object({ animeId: z.number().int().positive() }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  await prisma.listEntry.deleteMany({ where: { userId: user.id, animeId: parsed.data.animeId } });
  return NextResponse.json({ ok: true });
}
