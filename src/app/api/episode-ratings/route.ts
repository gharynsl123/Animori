import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  animeId: z.number().int().positive(),
  animeTitle: z.string().min(1).max(300).optional(),
  episode: z.number().int().positive().max(20000),
  score: z.number().int().min(1).max(10),
});

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const animeId = Number(searchParams.get("animeId"));
  if (!Number.isFinite(animeId)) return NextResponse.json({ error: "animeId tidak valid" }, { status: 400 });
  const ratings = await prisma.episodeRating.findMany({
    where: { userId: user.id, animeId },
    orderBy: { episode: "asc" },
  });
  return NextResponse.json({ ratings });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  const { animeId, animeTitle, episode, score } = parsed.data;
  const rating = await prisma.episodeRating.upsert({
    where: { userId_animeId_episode: { userId: user.id, animeId, episode } },
    update: { score, animeTitle: animeTitle ?? null },
    create: { userId: user.id, animeId, animeTitle: animeTitle ?? null, episode, score },
  });
  return NextResponse.json({ rating });
}
