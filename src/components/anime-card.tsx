import Image from "next/image";
import Link from "next/link";
import { EyeOff, Star } from "lucide-react";
import type { Anime } from "@/lib/anilist";
import { animeTitle, formatStatus } from "@/lib/anilist";

export function AnimeCard({ anime, blur = false }: { anime: Anime; blur?: boolean }) {
  const title = animeTitle(anime);
  const image = anime.coverImage.extraLarge || anime.coverImage.large;
  const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null;

  return (
    <Link
      href={`/anime/${anime.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elev)] shadow-[var(--shadow)] transition-transform duration-200 hover:-translate-y-1"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-muted)]">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${blur ? "blur-lg scale-110" : ""}`}
        />
        {blur && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[var(--bg)]/25 text-center backdrop-blur-[2px]">
            <EyeOff size={20} className="text-white drop-shadow" />
            <span className="text-[11px] font-semibold text-white drop-shadow">Konten eksplisit</span>
            <span className="text-[10px] text-white/90 drop-shadow">Buka detail untuk melihat</span>
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
          {score && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Star size={11} className="fill-amber-400 text-amber-400" />
              {score}
            </span>
          )}
          {anime.format && (
            <span className="ml-auto rounded-full bg-[var(--bg-elev)]/90 px-2 py-1 text-[10px] font-semibold text-[var(--fg)] backdrop-blur-sm">
              {anime.format.replace(/_/g, " ")}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className={`line-clamp-2 text-sm font-semibold leading-snug text-[var(--fg)] group-hover:text-[var(--primary)] transition-colors ${blur ? "blur-[5px] select-none" : ""}`}>
          {title}
        </h3>
        <div className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[var(--fg-muted)] ${blur ? "blur-[5px] select-none" : ""}`}>
          {anime.seasonYear && <span>{anime.seasonYear}</span>}
          {anime.episodes != null && <span>• {anime.episodes} ep</span>}
          {anime.status && <span className="truncate">• {formatStatus(anime.status)}</span>}
        </div>
        {anime.genres?.length > 0 && (
          <p className={`mt-2 line-clamp-1 text-[11px] text-[var(--fg-muted)] ${blur ? "blur-[5px] select-none" : ""}`}>
            {anime.genres.slice(0, 2).join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}

export function AnimeCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elev)]">
      <div className="skeleton aspect-[3/4] w-full rounded-none" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-3 w-1/2" />
      </div>
    </div>
  );
}
