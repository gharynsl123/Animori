export type Anime = {
  id: number;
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
  averageScore: number | null;
  meanScore: number | null;
  popularity: number | null;
  studios: { nodes: { name: string }[] };
  trailer: { id: string | null; site: string | null; thumbnail: string | null } | null;
  nextAiringEpisode: { airingAt: number; episode: number } | null;
};

export type AnimePage = {
  pageInfo: { hasNextPage: boolean; currentPage: number; lastPage: number; total: number };
  media: Anime[];
};

const ANILIST_URL = "https://graphql.anilist.co";

const MEDIA_FIELDS = `
  id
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
  averageScore
  meanScore
  popularity
  studios(isMain: true) { nodes { name } }
  trailer { id site thumbnail }
  nextAiringEpisode { airingAt episode }
`;

async function anilistFetch<T>(query: string, variables: Record<string, unknown>, revalidate = 600): Promise<T> {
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

export async function getTrendingAnime(page = 1, perPage = 20): Promise<AnimePage> {
  const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage lastPage total }
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${MEDIA_FIELDS} }
      }
    }
  `;
  const data = await anilistFetch<{ Page: AnimePage }>(query, { page, perPage }, 900);
  return data.Page;
}

export async function getPopularAnime(page = 1, perPage = 20): Promise<AnimePage> {
  const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage lastPage total }
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) { ${MEDIA_FIELDS} }
      }
    }
  `;
  const data = await anilistFetch<{ Page: AnimePage }>(query, { page, perPage }, 1800);
  return data.Page;
}

export async function getSeasonalAnime(page = 1, perPage = 20): Promise<AnimePage> {
  const now = new Date();
  const month = now.getMonth() + 1;
  const season = month <= 3 ? "WINTER" : month <= 6 ? "SPRING" : month <= 9 ? "SUMMER" : "FALL";
  const year = now.getFullYear();
  const query = `
    query ($page: Int, $perPage: Int, $season: MediaSeason, $seasonYear: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage lastPage total }
        media(type: ANIME, season: $season, seasonYear: $seasonYear, sort: POPULARITY_DESC, isAdult: false) { ${MEDIA_FIELDS} }
      }
    }
  `;
  const data = await anilistFetch<{ Page: AnimePage }>(query, { page, perPage, season, seasonYear: year }, 1800);
  return data.Page;
}

export async function searchAnime(search: string, page = 1, perPage = 20): Promise<AnimePage> {
  const query = `
    query ($page: Int, $perPage: Int, $search: String) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage lastPage total }
        media(type: ANIME, search: $search, sort: POPULARITY_DESC, isAdult: false) { ${MEDIA_FIELDS} }
      }
    }
  `;
  const data = await anilistFetch<{ Page: AnimePage }>(query, { page, perPage, search }, 300);
  return data.Page;
}

export type AnimeFilterOptions = {
  page?: number;
  perPage?: number;
  genre?: string;
  format?: string;
  sort?: "TRENDING_DESC" | "POPULARITY_DESC" | "SCORE_DESC" | "START_DATE_DESC";
  season?: string;
  seasonYear?: number;
  search?: string;
};

export async function getAnimeByFilter(opts: AnimeFilterOptions): Promise<AnimePage> {
  const page = opts.page ?? 1;
  const perPage = opts.perPage ?? 20;
  const sort = opts.sort ?? "POPULARITY_DESC";

  const varDefs: string[] = ["$page: Int", "$perPage: Int", "$sort: [MediaSort]"];
  const mediaArgs: string[] = ["type: ANIME", "sort: $sort", "isAdult: false"];
  const variables: Record<string, unknown> = { page, perPage, sort: [sort] };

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

  const query = `
    query (${varDefs.join(", ")}) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage lastPage total }
        media(${mediaArgs.join(", ")}) { ${MEDIA_FIELDS} }
      }
    }
  `;

  const data = await anilistFetch<{ Page: AnimePage }>(query, variables, 300);
  return data.Page;
}

export async function getAnimeById(id: number): Promise<Anime | null> {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) { ${MEDIA_FIELDS} }
    }
  `;
  try {
    const data = await anilistFetch<{ Media: Anime }>(query, { id }, 1800);
    return data.Media;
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
  "Action","Adventure","Comedy","Drama","Fantasy","Horror","Mystery","Romance","Sci-Fi","Slice of Life","Sports","Supernatural","Thriller","Mecha","Music","Psychological"
] as const;

export const FORMATS = [
  { value: "TV", label: "TV" },
  { value: "MOVIE", label: "Movie" },
  { value: "OVA", label: "OVA" },
  { value: "ONA", label: "ONA" },
  { value: "SPECIAL", label: "Special" },
  { value: "TV_SHORT", label: "TV Short" },
] as const;
