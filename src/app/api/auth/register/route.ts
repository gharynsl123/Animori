import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, hashPassword } from "@/lib/auth";
import { z } from "zod";
import { DEFAULT_BLOCKED_GENRES } from "@/lib/content";

const schema = z.object({
  email: z.string().email("Email tidak valid"),
  displayName: z.string().min(2, "Display name minimal 2 karakter").max(50),
  username: z.string().min(3, "Username minimal 3 karakter").max(24).regex(/^[a-zA-Z0-9_]+$/, "Username hanya boleh huruf, angka, underscore"),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()),
  birthMonth: z.number().int().min(1).max(12),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data tidak valid" }, { status: 400 });
    }
    const { email, displayName, username, password, birthYear, birthMonth } = parsed.data;

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }] },
      select: { email: true, username: true },
    });
    if (existing) {
      if (existing.email === email.toLowerCase()) {
        return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
      }
      return NextResponse.json({ error: "Username sudah dipakai" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        displayName: displayName.trim(),
        username: username.toLowerCase(),
        passwordHash,
        birthYear,
        birthMonth,
        blockedGenres: JSON.stringify(DEFAULT_BLOCKED_GENRES),
        blurExplicit: false,
      },
      select: { id: true, email: true, displayName: true, username: true },
    });

    await createSession(user);
    return NextResponse.json({ user });
  } catch (e) {
    console.error("Register error", e);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
