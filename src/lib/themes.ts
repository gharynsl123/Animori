import type { Anime } from "./anilist";

export type AnimeThemes = {
  openings: string[];
  endings: string[];
  tags: string[];
  source: "jikan" | "anilist";
};

/**
 * AniList tidak menyediakan lagu tema pembuka/penutup. Jika ID MyAnimeList tersedia,
 * ambil daftar OP/ED dari Jikan. Jika gagal (rate limit / jaringan), pakai tag AniList
 * sebagai informasi pendukung agar halaman tetap tampil.
 */
export async function getAnimeThemes(anime: Anime): Promise<AnimeThemes> {
  const fallback: AnimeThemes = {
    openings: [],
    endings: [],
    tags: anime.themes ?? [],
    source: "anilist",
  };
  if (!anime.idMal) return fallback;

  try {
    const res = await fetch(`https://api.jikan.moe/v4/anime/${anime.idMal}/full`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return fallback;

    const json = (await res.json()) as {
      data?: { theme?: { openings?: unknown; endings?: unknown } };
    };
    const clean = (value: unknown): string[] =>
      Array.isArray(value)
        ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim())
        : [];
    const openings = clean(json.data?.theme?.openings);
    const endings = clean(json.data?.theme?.endings);
    if (!openings.length && !endings.length) return fallback;
    return { openings, endings, tags: [], source: "jikan" };
  } catch {
    return fallback;
  }
}
