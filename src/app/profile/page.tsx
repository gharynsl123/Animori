import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Heart, Star, UserCircle, ListChecks, Clock } from "lucide-react";
import { ProfileSettings } from "@/components/profile-settings";
import { parseBlockedGenres } from "@/lib/content";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Profil" };

const STATUS_LABEL: Record<string, string> = {
  plan_to_watch: "Plan to Watch",
  watching: "Watching",
  completed: "Completed",
  on_hold: "On Hold",
  dropped: "Dropped",
};

function statusLabel(s: string) {
  return STATUS_LABEL[s] || s;
}

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");

  const [favorites, ratings, listEntries, episodeRatings, prefs] = await Promise.all([
    prisma.favorite.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.rating.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } }),
    prisma.listEntry.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } }),
    prisma.episodeRating.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, take: 20 }),
    prisma.user.findUnique({ where: { id: user.id }, select: { birthYear: true, birthMonth: true, blockedGenres: true, blurExplicit: true } }),
  ]);

  return (
    <main className="container-shell py-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <UserCircle size={34} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--fg)]">{user.displayName}</h1>
          <p className="text-[var(--fg-muted)]">@{user.username} · {user.email}</p>
        </div>
        <div className="sm:ml-auto grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elev)] px-4 py-3 text-center min-w-[80px]">
            <p className="text-xl font-bold text-[var(--fg)]">{favorites.length}</p>
            <p className="text-xs text-[var(--fg-muted)]">Favorit</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elev)] px-4 py-3 text-center min-w-[80px]">
            <p className="text-xl font-bold text-[var(--fg)]">{listEntries.length}</p>
            <p className="text-xs text-[var(--fg-muted)]">Di List</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elev)] px-4 py-3 text-center min-w-[80px]">
            <p className="text-xl font-bold text-[var(--fg)]">{ratings.length}</p>
            <p className="text-xs text-[var(--fg-muted)]">Rating</p>
          </div>
        </div>
      </div>

      <section className="mb-10">
        <ProfileSettings
          birthYear={prefs?.birthYear ?? null}
          birthMonth={prefs?.birthMonth ?? null}
          blockedGenres={parseBlockedGenres(prefs?.blockedGenres)}
          blurExplicit={prefs?.blurExplicit ?? false}
        />
      </section>

      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <ListChecks size={18} className="text-[var(--primary)]" />
          <h2 className="text-xl font-semibold text-[var(--fg)]">List Anime Saya</h2>
        </div>
        {listEntries.length === 0 ? (
          <div className="card-surface p-8 text-center">
            <p className="text-[var(--fg)] font-medium">List kamu masih kosong</p>
            <p className="text-sm text-[var(--fg-muted)] mt-1">Tambahkan anime ke list dari halaman detail (Plan to Watch, Watching, dll).</p>
            <Link href="/search" className="btn-primary mt-4 inline-flex">Jelajahi Anime</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {listEntries.map((entry) => (
              <Link key={entry.id} href={`/anime/${entry.animeId}`} className="card-surface p-3 flex items-center gap-3 hover:bg-[var(--bg-muted)]/40 transition-colors">
                <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-muted)]">
                  {entry.animeImage ? (
                    <Image src={entry.animeImage} alt={entry.animeTitle} fill sizes="56px" className="object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[var(--fg)] truncate">{entry.animeTitle}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className="chip">{statusLabel(entry.status)}</span>
                    <span className="text-[var(--fg-muted)] inline-flex items-center gap-1">
                      <Clock size={12} />
                      Progress {entry.progress}{entry.animeEpisodes ? ` / ${entry.animeEpisodes}` : ""} ep
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg-muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--primary)]"
                      style={{ width: `${entry.animeEpisodes ? Math.min(100, (entry.progress / entry.animeEpisodes) * 100) : entry.status === "completed" ? 100 : entry.progress > 0 ? 15 : 2}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Heart size={18} className="text-[var(--primary)]" />
          <h2 className="text-xl font-semibold text-[var(--fg)]">Anime Favorit</h2>
        </div>
        {favorites.length === 0 ? (
          <div className="card-surface p-8 text-center">
            <p className="text-[var(--fg)] font-medium">Belum ada anime favorit</p>
            <p className="text-sm text-[var(--fg-muted)] mt-1">Simpan anime yang kamu suka dari halaman detail.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {favorites.map((fav) => (
              <Link key={fav.id} href={`/anime/${fav.animeId}`} className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elev)] shadow-[var(--shadow)] hover:-translate-y-1 transition-transform">
                <div className="relative aspect-[3/4] w-full bg-[var(--bg-muted)]">
                  {fav.animeImage ? (
                    <Image src={fav.animeImage} alt={fav.animeTitle} fill sizes="(max-width: 640px) 50vw, 20vw" className="object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[var(--fg-muted)] text-sm">No image</div>
                  )}
                  {fav.animeScore != null && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[11px] font-semibold text-white">
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                      {fav.animeScore.toFixed(1)}
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="line-clamp-2 text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--primary)]">{fav.animeTitle}</h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Star size={18} className="text-[var(--primary)]" />
          <h2 className="text-xl font-semibold text-[var(--fg)]">Rating Anime Terbaru</h2>
        </div>
        {ratings.length === 0 ? (
          <div className="card-surface p-6 text-sm text-[var(--fg-muted)]">Kamu belum memberi rating.</div>
        ) : (
          <div className="card-surface divide-y divide-[var(--border)]">
            {ratings.slice(0, 10).map((r) => (
              <Link key={r.id} href={`/anime/${r.animeId}`} className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-muted)] transition-colors">
                <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded-md bg-[var(--bg-muted)]">
                  {r.animeImage ? <Image src={r.animeImage} alt={r.animeTitle || "Anime"} fill sizes="36px" className="object-cover" /> : null}
                </div>
                <span className="text-sm text-[var(--fg)] truncate flex-1">{r.animeTitle || `Anime #${r.animeId}`}</span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--fg)] shrink-0">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {r.score}/10
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center gap-2 mb-4">
          <Star size={18} className="text-[var(--primary)]" />
          <h2 className="text-xl font-semibold text-[var(--fg)]">Rating Episode Terbaru</h2>
        </div>
        {episodeRatings.length === 0 ? (
          <div className="card-surface p-6 text-sm text-[var(--fg-muted)]">Belum ada rating episode.</div>
        ) : (
          <div className="card-surface divide-y divide-[var(--border)]">
            {episodeRatings.map((r) => (
              <Link key={r.id} href={`/anime/${r.animeId}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-[var(--bg-muted)] transition-colors">
                <div className="min-w-0">
                  <p className="text-sm text-[var(--fg)] truncate">{r.animeTitle || `Anime #${r.animeId}`}</p>
                  <p className="text-xs text-[var(--fg-muted)]">Episode {r.episode}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--fg)] shrink-0">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {r.score}/10
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
