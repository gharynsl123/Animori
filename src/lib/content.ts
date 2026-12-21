export const EXPLICIT_GENRES = ["Ecchi", "Hentai", "Erotica"] as const;
export const DEFAULT_BLOCKED_GENRES: string[] = [...EXPLICIT_GENRES];

const normalizedExplicit = new Set<string>(EXPLICIT_GENRES.map((genre) => genre.toLowerCase()));

export type Preferences = {
  birthYear: number | null;
  birthMonth: number | null;
  blockedGenres: string[];
  blurExplicit: boolean;
};

export type AnimeContent = {
  genres: string[];
  isAdult?: boolean | null;
};

export function parseBlockedGenres(value: string | null | undefined): string[] {
  if (!value) return [...DEFAULT_BLOCKED_GENRES];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [...DEFAULT_BLOCKED_GENRES];
  } catch {
    return [...DEFAULT_BLOCKED_GENRES];
  }
}

/** Pengunjung tanpa akun tetap memakai daftar blokir bawaan. */
export function effectiveBlockedGenres(prefs: Preferences | null): string[] {
  return prefs ? prefs.blockedGenres : [...DEFAULT_BLOCKED_GENRES];
}

export function isAdultBirth(
  birthYear: number | null,
  birthMonth: number | null,
  now = new Date(),
): boolean {
  if (!birthYear || !birthMonth || birthMonth < 1 || birthMonth > 12) return false;
  let age = now.getFullYear() - birthYear;
  if (now.getMonth() + 1 < birthMonth) age -= 1;
  return age >= 18;
}

/**
 * Akun boleh melihat konten eksplisit hanya jika sudah login, berusia minimal 18,
 * dan masih ada genre eksplisit yang tidak diblokir.
 */
export function canAccessExplicit(prefs: Preferences | null, now = new Date()): boolean {
  if (!prefs) return false;
  if (!isAdultBirth(prefs.birthYear, prefs.birthMonth, now)) return false;
  const blocked = new Set(prefs.blockedGenres.map((genre) => genre.toLowerCase()));
  return EXPLICIT_GENRES.some((genre) => !blocked.has(genre.toLowerCase()));
}

export function isExplicitAnime(anime: AnimeContent): boolean {
  if (anime.isAdult) return true;
  return anime.genres?.some((genre) => normalizedExplicit.has(genre.toLowerCase())) ?? false;
}

/** Satu genre yang masih diblokir cukup untuk menyembunyikan anime tersebut. */
export function isHiddenForViewer(anime: AnimeContent, prefs: Preferences | null, now = new Date()): boolean {
  const blocked = new Set(effectiveBlockedGenres(prefs).map((genre) => genre.toLowerCase()));
  if (anime.genres?.some((genre) => blocked.has(genre.toLowerCase()))) return true;
  if (isExplicitAnime(anime) && !isAdultBirth(prefs?.birthYear ?? null, prefs?.birthMonth ?? null, now)) {
    return true;
  }
  return false;
}

export function filterExplicit<T extends AnimeContent>(items: T[], prefs: Preferences | null): T[] {
  return items.filter((item) => !isHiddenForViewer(item, prefs));
}

export function shouldBlur<T extends AnimeContent>(item: T, prefs: Preferences | null): boolean {
  if (!prefs?.blurExplicit) return false;
  return isExplicitAnime(item);
}
