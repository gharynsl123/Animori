import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAccessExplicit, parseBlockedGenres } from "@/lib/content";
import { z } from "zod";

const schema = z.object({
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()).nullable(),
  birthMonth: z.number().int().min(1).max(12).nullable(),
  blockedGenres: z.array(z.string()).max(50),
  blurExplicit: z.boolean(),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { birthYear: true, birthMonth: true, blockedGenres: true, blurExplicit: true },
  });
  if (!user) return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
  const blockedGenres = parseBlockedGenres(user.blockedGenres);
  return NextResponse.json({
    birthYear: user.birthYear,
    birthMonth: user.birthMonth,
    blockedGenres,
    blurExplicit: user.blurExplicit,
    canAccessExplicit: canAccessExplicit({
      birthYear: user.birthYear,
      birthMonth: user.birthMonth,
      blockedGenres,
      blurExplicit: user.blurExplicit,
    }),
  });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data tidak valid" }, { status: 400 });
  const { birthYear, birthMonth, blockedGenres, blurExplicit } = parsed.data;
  if ((birthYear == null) !== (birthMonth == null)) {
    return NextResponse.json({ error: "Tahun dan bulan kelahiran harus diisi berdua" }, { status: 400 });
  }
  const user = await prisma.user.update({
    where: { id: session.id },
    data: {
      birthYear,
      birthMonth,
      blockedGenres: JSON.stringify(blockedGenres),
      blurExplicit,
    },
    select: { birthYear: true, birthMonth: true, blockedGenres: true, blurExplicit: true },
  });
  const safeBlocked = parseBlockedGenres(user.blockedGenres);
  return NextResponse.json({
    ok: true,
    birthYear: user.birthYear,
    birthMonth: user.birthMonth,
    blockedGenres: safeBlocked,
    blurExplicit: user.blurExplicit,
    canAccessExplicit: canAccessExplicit({
      birthYear: user.birthYear,
      birthMonth: user.birthMonth,
      blockedGenres: safeBlocked,
      blurExplicit: user.blurExplicit,
    }),
  });
}
