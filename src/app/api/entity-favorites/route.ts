import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const KINDS = ["voice_actor", "staff", "studio"] as const;

const schema = z.object({
  kind: z.enum(KINDS),
  entityId: z.number().int().positive(),
  name: z.string().min(1).max(200),
  image: z.string().max(1000).nullable().optional(),
  link: z.string().max(1000).nullable().optional(),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.entityFavorite.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data tidak valid" }, { status: 400 });
  }
  const { kind, entityId, name, image, link } = parsed.data;

  const existing = await prisma.entityFavorite.findUnique({
    where: { userId_kind_entityId: { userId: session.id, kind, entityId } },
    select: { id: true },
  });

  if (existing) {
    await prisma.entityFavorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ favorite: false });
  }

  await prisma.entityFavorite.create({
    data: {
      userId: session.id,
      kind,
      entityId,
      name: name.trim(),
      image: image || null,
      link: link || null,
    },
  });
  return NextResponse.json({ favorite: true });
}
