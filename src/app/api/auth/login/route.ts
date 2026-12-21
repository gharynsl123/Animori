import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, verifyPassword } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({
  identifier: z.string().min(1, "Email atau username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data tidak valid" }, { status: 400 });
    }
    const { identifier, password } = parsed.data;
    const ident = identifier.toLowerCase().trim();

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: ident }, { username: ident }] },
    });
    if (!user) {
      return NextResponse.json({ error: "Email/username atau password salah" }, { status: 401 });
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Email/username atau password salah" }, { status: 401 });
    }

    await createSession({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      username: user.username,
    });

    return NextResponse.json({
      user: { id: user.id, email: user.email, displayName: user.displayName, username: user.username },
    });
  } catch (e) {
    console.error("Login error", e);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
