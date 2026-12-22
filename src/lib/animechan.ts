export type AnimeQuote = {
  content: string;
  anime: { id: number; name: string; altName?: string | null };
  character: { id: number; name: string };
};

type QuoteResponse = { status: string; data: AnimeQuote | AnimeQuote[] | null };

const BASE = "https://api.animechan.io/v1";

async function animeChanFetch<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getRandomQuote(): Promise<AnimeQuote | null> {
  const json = await animeChanFetch<QuoteResponse>("/quotes/random", 0);
  if (!json || json.status !== "success" || !json.data || Array.isArray(json.data)) return null;
  return json.data;
}

export async function getQuotesByAnime(anime: string): Promise<AnimeQuote[]> {
  const q = anime.trim();
  if (!q) return [];
  const json = await animeChanFetch<QuoteResponse>(`/quotes?anime=${encodeURIComponent(q)}`, 300);
  if (!json || json.status !== "success" || !json.data) return [];
  return Array.isArray(json.data) ? json.data : [json.data];
}

export function uniqueAnimeNames(quotes: AnimeQuote[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const quote of quotes) {
    const name = quote.anime?.name?.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}
