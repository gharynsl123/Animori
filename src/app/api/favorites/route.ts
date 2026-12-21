import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  animeId: z.number().int().positive(),
  animeTitle: z.string().min(1).max(300),
  animeImage: z.string().url().nullable().optional(),
  animeScore: z.number().nullable().optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ favorites });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  const { animeId, animeTitle, animeImage, animeScore } = parsed.data;
  const fav = await prisma.favorite.upsert({
    where: { userId_animeId: { userId: user.id, animeId } },
    update: { animeTitle, animeImage: animeImage ?? null, animeScore: animeScore ?? null },
    create: { userId: user.id, animeId, animeTitle, animeImage: animeImage ?? null, animeScore: animeScore ?? null },
  });
  return NextResponse.json({ favorite: fav });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = z.object({ animeId: z.number().int().positive() }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  await prisma.favorite.deleteMany({ where: { userId: user.id, animeId: parsed.data.animeId } });
  return NextResponse.json({ ok: true });
}
