import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Mic2 } from "lucide-react";
import { getVoiceActor } from "@/lib/anilist-extras";
import { getViewerPreferences } from "@/lib/preferences";
import { filterExplicit, shouldBlur } from "@/lib/content";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FavoriteEntityButton } from "@/components/favorite-entity-button";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const actor = await getVoiceActor(Number(id));
  return { title: actor ? `${actor.name} — Voice Actor` : "Voice actor tidak ditemukan" };
}

export default async function VoiceActorPage({ params }: Props) {
  const { id } = await params;
  const actorId = Number(id);
  if (!Number.isFinite(actorId)) notFound();

  const [actor, prefs, user] = await Promise.all([
    getVoiceActor(actorId),
    getViewerPreferences(),
    getSessionUser(),
  ]);
  if (!actor) notFound();

  let saved = false;
  if (user) {
    const favorite = await prisma.entityFavorite.findUnique({
      where: { userId_kind_entityId: { userId: user.id, kind: "voice_actor", entityId: actorId } },
      select: { id: true },
    });
    saved = !!favorite;
  }

  const roles = filterExplicit(actor.roles, prefs);

  return (
    <main className="container-shell py-8">
      <Link href="/search" className="inline-flex items-center gap-1.5 text-sm text-[var(--fg-muted)] hover:text-[var(--fg)]">
        <ArrowLeft size={15} /> Kembali
      </Link>

      <div className="card-surface mt-4 p-6 flex flex-col sm:flex-row gap-5 sm:items-center">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[var(--bg-muted)]">
          {actor.image ? (
            <Image src={actor.image} alt={actor.name} fill sizes="96px" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-[var(--fg-muted)]"><Mic2 size={28} /></div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--fg)]">{actor.name}</h1>
          {actor.native && <p className="mt-1 text-[var(--fg-muted)]">{actor.native}</p>}
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {actor.favourites.toLocaleString("id-ID")} favorit di AniList · {roles.length} peran karakter ditampilkan
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <FavoriteEntityButton
              kind="voice_actor"
              entityId={actor.id}
              name={actor.name}
              image={actor.image}
              link={actor.siteUrl}
              initialFavorite={saved}
              isLoggedIn={!!user}
            />
            {actor.siteUrl && (
              <a href={actor.siteUrl} target="_blank" rel="noreferrer" className="btn-secondary !py-2 text-sm inline-flex items-center gap-1.5">
                Lihat di AniList <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-center gap-2 mb-5">
          <Mic2 size={18} className="text-[var(--primary)]" />
          <h2 className="text-xl font-semibold text-[var(--fg)]">Karakter yang diperankan</h2>
        </div>
        {roles.length === 0 ? (
          <div className="card-surface p-8 text-center text-[var(--fg-muted)]">
            Belum ada peran karakter yang bisa ditampilkan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {roles.map((role, idx) => {
              const blurred = shouldBlur(role, prefs);
              return (
                <Link
                  key={`${role.characterId}-${role.animeId}-${idx}`}
                  href={`/anime/${role.animeId}`}
                  className="card-surface p-3 flex gap-3 hover:bg-[var(--bg-muted)]/40 transition-colors"
                >
                  <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-muted)]">
                    {role.characterImage ? (
                      <Image src={role.characterImage} alt={role.characterName} fill sizes="56px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--fg)] truncate">{role.characterName}</p>
                    <p className="text-xs text-[var(--fg-muted)]">{role.role ? role.role.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : "Peran"}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="relative h-10 w-7 shrink-0 overflow-hidden rounded-md bg-[var(--bg-muted)]">
                        {role.animeCover ? (
                          <Image src={role.animeCover} alt="" fill sizes="28px" className={`object-cover ${blurred ? "blur-sm scale-110" : ""}`} />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-xs font-medium text-[var(--fg)] line-clamp-1 ${blurred ? "blur-[4px] select-none" : ""}`}>{role.animeTitle}</p>
                        <p className="text-[11px] text-[var(--fg-muted)]">
                          {[role.animeFormat?.replace(/_/g, " "), role.animeYear].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
