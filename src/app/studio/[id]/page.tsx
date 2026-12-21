import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Heart, Sparkles } from "lucide-react";
import { getStudio } from "@/lib/anilist-extras";
import { getViewerPreferences } from "@/lib/preferences";
import { filterExplicit, shouldBlur } from "@/lib/content";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AnimeCard } from "@/components/anime-card";
import { FavoriteEntityButton } from "@/components/favorite-entity-button";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const studio = await getStudio(Number(id));
  return { title: studio ? `${studio.name} — Studio` : "Studio tidak ditemukan" };
}

export default async function StudioPage({ params }: Props) {
  const { id } = await params;
  const studioId = Number(id);
  if (!Number.isFinite(studioId)) notFound();

  const [studio, prefs, user] = await Promise.all([
    getStudio(studioId),
    getViewerPreferences(),
    getSessionUser(),
  ]);
  if (!studio) notFound();

  let saved = false;
  if (user) {
    const favorite = await prisma.entityFavorite.findUnique({
      where: { userId_kind_entityId: { userId: user.id, kind: "studio", entityId: studioId } },
      select: { id: true },
    });
    saved = !!favorite;
  }

  const media = filterExplicit(studio.media, prefs);

  return (
    <main className="container-shell py-8">
      <Link href="/search" className="inline-flex items-center gap-1.5 text-sm text-[var(--fg-muted)] hover:text-[var(--fg)]">
        <ArrowLeft size={15} /> Kembali
      </Link>

      <div className="card-surface mt-4 p-6 flex flex-col sm:flex-row gap-5 sm:items-center">
        <div className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <Sparkles size={30} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--fg)]">{studio.name}</h1>
            {studio.isAnimationStudio && <span className="chip">Studio Animasi</span>}
          </div>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {studio.favourites.toLocaleString("id-ID")} favorit di AniList · {media.length} anime ditampilkan
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <FavoriteEntityButton
              kind="studio"
              entityId={studio.id}
              name={studio.name}
              link={studio.siteUrl}
              initialFavorite={saved}
              isLoggedIn={!!user}
            />
            {studio.siteUrl && (
              <a href={studio.siteUrl} target="_blank" rel="noreferrer" className="btn-secondary !py-2 text-sm inline-flex items-center gap-1.5">
                Lihat di AniList <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-center gap-2 mb-5">
          <Heart size={18} className="text-[var(--primary)]" />
          <h2 className="text-xl font-semibold text-[var(--fg)]">Anime dari {studio.name}</h2>
        </div>
        {media.length === 0 ? (
          <div className="card-surface p-8 text-center text-[var(--fg-muted)]">
            Belum ada anime yang bisa ditampilkan untuk studio ini.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {media.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} blur={shouldBlur(anime, prefs)} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
