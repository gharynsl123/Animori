import { anilistFetch, MEDIA_FIELDS, withThemes, type Anime } from "./anilist";

type Title = { romaji: string; english: string | null; native: string | null };
type Image = { large: string; extraLarge?: string | null; medium?: string | null };

export type RelationCard = {
  id: number;
  title: string;
  cover: string | null;
  format: string | null;
  seasonYear: number | null;
  relationType: string;
  isAdult: boolean;
  genres: string[];
};

export type VoiceActor = {
  id: number;
  name: string;
  native: string | null;
  image: string | null;
  link: string | null;
  language: string | null;
  characters: string[];
};

export type StaffPerson = {
  id: number;
  name: string;
  native: string | null;
  image: string | null;
  link: string | null;
  roles: string[];
};

export type AnimeExtras = {
  relations: RelationCard[];
  voiceActors: VoiceActor[];
  staff: StaffPerson[];
};

export type StudioInfo = {
  id: number;
  name: string;
  siteUrl: string | null;
  isAnimationStudio: boolean;
  favourites: number;
  media: Anime[];
};

function titleOf(title: Title): string {
  return title.english || title.romaji || title.native || "Untitled";
}

const EMPTY_EXTRAS: AnimeExtras = { relations: [], voiceActors: [], staff: [] };

export async function getAnimeExtras(id: number): Promise<AnimeExtras> {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        relations {
          edges {
            relationType
            node { id title { romaji english native } coverImage { large extraLarge } format seasonYear isAdult genres }
          }
        }
        characters(perPage: 12) {
          edges {
            node { id name { full } image { large medium } }
            jp: voiceActors(language: JAPANESE) { id name { full native } languageV2 image { large medium } siteUrl }
            en: voiceActors(language: ENGLISH) { id name { full native } languageV2 image { large medium } siteUrl }
          }
        }
        staff(perPage: 12) {
          edges { role node { id name { full native } image { large medium } siteUrl } }
        }
      }
    }
  `;

  try {
    const data = await anilistFetch<{
      Media: {
        relations: { edges: { relationType: string; node: { id: number; title: Title; coverImage: Image; format: string | null; seasonYear: number | null; isAdult: boolean; genres: string[] } }[] } | null;
        characters: {
          edges: {
            node: { name: { full: string } };
            jp: { id: number; name: { full: string; native: string | null }; languageV2: string | null; image: Image; siteUrl: string | null }[] | null;
            en: { id: number; name: { full: string; native: string | null }; languageV2: string | null; image: Image; siteUrl: string | null }[] | null;
          }[];
        } | null;
        staff: { edges: { role: string | null; node: { id: number; name: { full: string; native: string | null }; image: Image; siteUrl: string | null } | null }[] } | null;
      } | null;
    }>(query, { id }, 1800);

    const media = data.Media;
    if (!media) return EMPTY_EXTRAS;

    const relations: RelationCard[] = (media.relations?.edges ?? []).map((edge) => ({
      id: edge.node.id,
      title: titleOf(edge.node.title),
      cover: edge.node.coverImage.extraLarge || edge.node.coverImage.large || null,
      format: edge.node.format,
      seasonYear: edge.node.seasonYear,
      relationType: edge.relationType,
      isAdult: edge.node.isAdult,
      genres: edge.node.genres ?? [],
    }));

    const actorMap = new Map<number, VoiceActor>();
    for (const edge of media.characters?.edges ?? []) {
      const characterName = edge.node.name.full;
      for (const va of [...(edge.jp ?? []), ...(edge.en ?? [])]) {
        const current = actorMap.get(va.id) ?? {
          id: va.id,
          name: va.name.full,
          native: va.name.native,
          image: va.image.large || va.image.medium || null,
          link: va.siteUrl,
          language: va.languageV2,
          characters: [],
        };
        if (!current.characters.includes(characterName)) current.characters.push(characterName);
        actorMap.set(va.id, current);
      }
    }

    const staffMap = new Map<number, StaffPerson>();
    for (const edge of media.staff?.edges ?? []) {
      if (!edge.node) continue;
      const current = staffMap.get(edge.node.id) ?? {
        id: edge.node.id,
        name: edge.node.name.full,
        native: edge.node.name.native,
        image: edge.node.image.large || edge.node.image.medium || null,
        link: edge.node.siteUrl,
        roles: [],
      };
      if (edge.role && !current.roles.includes(edge.role)) current.roles.push(edge.role);
      staffMap.set(edge.node.id, current);
    }

    return {
      relations,
      voiceActors: [...actorMap.values()],
      staff: [...staffMap.values()],
    };
  } catch {
    return EMPTY_EXTRAS;
  }
}

export async function getStudio(id: number): Promise<StudioInfo | null> {
  const query = `
    query ($id: Int) {
      Studio(id: $id) {
        id
        name
        siteUrl
        isAnimationStudio
        favourites
        media(page: 1, perPage: 24, sort: START_DATE_DESC) {
          nodes { ${MEDIA_FIELDS} }
        }
      }
    }
  `;

  try {
    const data = await anilistFetch<{
      Studio: {
        id: number;
        name: string;
        siteUrl: string | null;
        isAnimationStudio: boolean;
        favourites: number;
        media: { nodes: Anime[] } | null;
      } | null;
    }>(query, { id }, 1800);
    const studio = data.Studio;
    if (!studio) return null;
    return {
      id: studio.id,
      name: studio.name,
      siteUrl: studio.siteUrl,
      isAnimationStudio: studio.isAnimationStudio,
      favourites: studio.favourites ?? 0,
      media: (studio.media?.nodes ?? []).map(withThemes),
    };
  } catch {
    return null;
  }
}
