import "server-only";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "./prisma";
import { parseBlockedGenres, type Preferences } from "./content";

const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET || "dev-secret-change-me-please-animori-2026"
);

export async function getViewerPreferences(): Promise<Preferences | null> {
  const token = (await cookies()).get("animori_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    const userId = (payload.user as { id?: string } | undefined)?.id;
    if (!userId) return null;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { birthYear: true, birthMonth: true, blockedGenres: true, blurExplicit: true },
    });
    if (!user) return null;
    return {
      birthYear: user.birthYear,
      birthMonth: user.birthMonth,
      blockedGenres: parseBlockedGenres(user.blockedGenres),
      blurExplicit: user.blurExplicit,
    };
  } catch {
    return null;
  }
}
