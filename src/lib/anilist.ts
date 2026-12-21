export type Anime = {
  id: number;
  idMal: number | null;
  title: { romaji: string; english: string | null; native: string | null };
  coverImage: { large: string; extraLarge: string | null; color: string | null };
  bannerImage: string | null;
  description: string | null;
  episodes: number | null;
  duration: number | null;
  status: string | null;
  season: string | null;
  seasonYear: number | null;
  format: string | null;
  genres: string[];
  isAdult: boolean;
  tags?: { name: string; rank?: number | null; isMediaSpoiler?: boolean | null }[];
  themes: string[];
  averageScore: number | null;
  meanScore: number | null;
  popularity: number | null;
  studios: { nodes: { id: number; name: string; siteUrl: string | null }[] };
  trailer: { id: string | null; site: string | null; thumbnail: string | null } | null;
  nextAiringEpisode: { airingAt: number; episode: number } | null;
};

export type AnimePage = {
  pageInfo: { hasNextPage: boolean; currentPage: number; lastPage: number; total: number };
  media: Anime[];
};

const ANILIST_URL = "https://graphql.anilist.co";

export const MEDIA_FIELDS = `
  id
  idMal
  title { romaji english native }
  coverImage { large extraLarge color }
  bannerImage
  description(asHtml: false)
  episodes
  duration
  status
  season
  seasonYear
  format
  genres
  isAdult
  tags { name rank isMediaSpoiler }
  averageScore
  meanScore
  popularity
  studios(isMain: true) { nodes { id name siteUrl } }
  trailer { id site thumbnail }
  nextAiringEpisode { airingAt episode }
`;

export async function anilistFetch<T>(query: string, variables: Record<string, unknown>, revalidate = 600): Promise<T> {
  const res = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate },
  });
  if (!res.ok) {
    throw new Error(`AniList error: ${res.status}`);
  }
  const json = await res.json();
  if (json.errors) {
    throw new Error(json.errors?.[0]?.message || "AniList request failed");
  }
  return json.data as T;
}

type FetchPageOptions = {
  page: number;
  perPage: number;
  mediaArgs: string[];
  varDefs?: string[];
  variables?: Record<string, unknown>;
  includeAdult?: boolean;
  revalidate?: number;
};

/**
 * AniList memakai filter `isAdult` yang eksklusif (false = hanya normal, true = hanya dewasa).
 * Untuk pengguna dewasa yang membuka blokir genre, kita ambil dua halaman dan menyelanya
 * sehingga anime biasa tetap muncul di galeri bersama konten eksplisit.
 */
async function fetchAnimePage(opts: FetchPageOptions): Promise<AnimePage> {
  const varDefs = Array.from(new Set(["$page: Int", "$perPage: Int", ...(opts.varDefs ?? [])]));
  const buildQuery = (isAdult: boolean) => `
    query (${varDefs.join(", ")}) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage lastPage total }
        media(${[...opts.mediaArgs, `isAdult: ${isAdult}`].join(", ")}) { ${MEDIA_FIELDS} }
      }
    }
  `;
  const variables = { page: opts.page, perPage: opts.perPage, ...(opts.variables ?? {}) };
  const revalidate = opts.revalidate ?? 600;

  if (!opts.includeAdult) {
    const data = await anilistFetch<{ Page: AnimePage }>(buildQuery(false), variables, revalidate);
    return withThemesPage(data.Page);
  }

  const [safeData, adultData] = await Promise.all([
    anilistFetch<{ Page: AnimePage }>(buildQuery(false), variables, revalidate),
    anilistFetch<{ Page: AnimePage }>(buildQuery(true), variables, revalidate).catch(() => null),
  ]);
  const emptyPage: AnimePage = {
    pageInfo: { hasNextPage: false, currentPage: opts.page, lastPage: opts.page, total: 0 },
    media: [],
  };
  return withThemesPage(mergePages(safeData.Page, adultData?.Page ?? emptyPage, opts.perPage));
}

function mergePages(safe: AnimePage, adult: AnimePage, perPage: number): AnimePage {
  const media: Anime[] = [];
  const length = Math.max(safe.media.length, adult.media.length);
  for (let i = 0; i < length && media.length < perPage; i++) {
    if (safe.media[i]) media.push(safe.media[i]);
    if (adult.media[i] && media.length < perPage) media.push(adult.media[i]);
  }
  return {
    pageInfo: {
      hasNextPage: safe.pageInfo.hasNextPage || adult.pageInfo.hasNextPage,
      currentPage: safe.pageInfo.currentPage,
      lastPage: Math.max(safe.pageInfo.lastPage || 1, adult.pageInfo.lastPage || 1),
      total: (safe.pageInfo.total || 0) + (adult.pageInfo.total || 0),
    },
    media,
  };
}

export async function getTrendingAnime(page = 1, perPage = 20, includeAdult = false): Promise<AnimePage> {
  return fetchAnimePage({
    page,
    perPage,
    includeAdult,
    mediaArgs: ["type: ANIME", "sort: TRENDING_DESC"],
    revalidate: 900,
  });
}

export async function getPopularAnime(page = 1, perPage = 20, includeAdult = false): Promise<AnimePage> {
  return fetchAnimePage({
    page,
    perPage,
    includeAdult,
    mediaArgs: ["type: ANIME", "sort: POPULARITY_DESC"],
    revalidate: 1800,
  });
}

export async function getSeasonalAnime(page = 1, perPage = 20, includeAdult = false): Promise<AnimePage> {
  const now = new Date();
  const month = now.getMonth() + 1;
  const season = month <= 3 ? "WINTER" : month <= 6 ? "SPRING" : month <= 9 ? "SUMMER" : "FALL";
  return fetchAnimePage({
    page,
    perPage,
    includeAdult,
    mediaArgs: ["type: ANIME", "season: $season", "seasonYear: $seasonYear", "sort: POPULARITY_DESC"],
    varDefs: ["$season: MediaSeason", "$seasonYear: Int"],
    variables: { season, seasonYear: now.getFullYear() },
    revalidate: 1800,
  });
}

export async function searchAnime(search: string, page = 1, perPage = 20, includeAdult = false): Promise<AnimePage> {
  return fetchAnimePage({
    page,
    perPage,
    includeAdult,
    mediaArgs: ["type: ANIME", "search: $search", "sort: POPULARITY_DESC"],
    varDefs: ["$search: String"],
    variables: { search },
    revalidate: 300,
  });
}

export type AnimeFilterOptions = {
  page?: number;
  perPage?: number;
  genre?: string;
  format?: string;
  includeAdult?: boolean;
  sort?: "TRENDING_DESC" | "POPULARITY_DESC" | "SCORE_DESC" | "START_DATE_DESC";
  season?: string;
  seasonYear?: number;
  search?: string;
};

export async function getAnimeByFilter(opts: AnimeFilterOptions): Promise<AnimePage> {
  const mediaArgs = ["type: ANIME", "sort: $sort"];
  const varDefs: string[] = ["$sort: [MediaSort]"];
  const variables: Record<string, unknown> = { sort: [opts.sort ?? "POPULARITY_DESC"] };

  if (opts.genre) {
    varDefs.push("$genre: String");
    mediaArgs.push("genre: $genre");
    variables.genre = opts.genre;
  }
  if (opts.format) {
    varDefs.push("$format: MediaFormat");
    mediaArgs.push("format: $format");
    variables.format = opts.format;
  }
  if (opts.search) {
    varDefs.push("$search: String");
    mediaArgs.push("search: $search");
    variables.search = opts.search;
  }
  if (opts.season) {
    varDefs.push("$season: MediaSeason");
    mediaArgs.push("season: $season");
    variables.season = opts.season;
  }
  if (opts.seasonYear) {
    varDefs.push("$seasonYear: Int");
    mediaArgs.push("seasonYear: $seasonYear");
    variables.seasonYear = opts.seasonYear;
  }

  return fetchAnimePage({
    page: opts.page ?? 1,
    perPage: opts.perPage ?? 20,
    includeAdult: opts.includeAdult ?? false,
    mediaArgs,
    varDefs,
    variables,
    revalidate: 300,
  });
}

export async function getAnimeById(id: number): Promise<Anime | null> {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) { ${MEDIA_FIELDS} }
    }
  `;
  try {
    const data = await anilistFetch<{ Media: Anime }>(query, { id }, 1800);
    return withThemes(data.Media);
  } catch {
    return null;
  }
}

export function animeTitle(anime: Pick<Anime, "title">): string {
  return anime.title.english || anime.title.romaji || anime.title.native || "Untitled";
}

export function formatStatus(status: string | null): string {
  if (!status) return "Unknown";
  return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export const GENRES = [
  "Action","Adventure","Comedy","Drama","Ecchi","Fantasy","Hentai","Horror","Mahou Shoujo","Mystery","Romance","Sci-Fi","Slice of Life","Sports","Supernatural","Thriller","Mecha","Music","Psychological"
] as const;

export const FORMATS = [
  { value: "TV", label: "TV" },
  { value: "MOVIE", label: "Movie" },
  { value: "OVA", label: "OVA" },
  { value: "ONA", label: "ONA" },
  { value: "SPECIAL", label: "Special" },
  { value: "TV_SHORT", label: "TV Short" },
] as const;

export function withThemes<T extends Anime>(anime: T): T & { themes: string[] } {
  const themes = (anime.tags || [])
    .filter((t) => !t.isMediaSpoiler && (t.rank ?? 0) >= 50)
    .map((t) => t.name)
    .slice(0, 6);
  return { ...anime, themes };
}

export function withThemesPage(page: AnimePage): AnimePage {
  return { ...page, media: page.media.map(withThemes) };
}
