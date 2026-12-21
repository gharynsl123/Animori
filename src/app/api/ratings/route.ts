import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  animeId: z.number().int().positive(),
  score: z.number().int().min(1).max(10),
  animeTitle: z.string().min(1).max(300).optional(),
  animeImage: z.string().url().nullable().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const animeId = Number(searchParams.get("animeId"));
  if (!Number.isFinite(animeId)) return NextResponse.json({ error: "animeId tidak valid" }, { status: 400 });

  const agg = await prisma.rating.aggregate({
    where: { animeId },
    _avg: { score: true },
    _count: { score: true },
  });

  const user = await getSessionUser();
  let myRating: number | null = null;
  if (user) {
    const mine = await prisma.rating.findUnique({ where: { userId_animeId: { userId: user.id, animeId } } });
    myRating = mine?.score ?? null;
  }

  return NextResponse.json({
    animeId,
    average: agg._avg.score ? Math.round(agg._avg.score * 10) / 10 : null,
    count: agg._count.score,
    myRating,
  });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  const { animeId, score, animeTitle, animeImage } = parsed.data;

  const rating = await prisma.rating.upsert({
    where: { userId_animeId: { userId: user.id, animeId } },
    update: { score, animeTitle: animeTitle ?? null, animeImage: animeImage ?? null },
    create: { userId: user.id, animeId, score, animeTitle: animeTitle ?? null, animeImage: animeImage ?? null },
  });

  const agg = await prisma.rating.aggregate({
    where: { animeId },
    _avg: { score: true },
    _count: { score: true },
  });

  return NextResponse.json({
    rating,
    average: agg._avg.score ? Math.round(agg._avg.score * 10) / 10 : null,
    count: agg._count.score,
  });
}
