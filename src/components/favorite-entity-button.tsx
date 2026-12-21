"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart } from "lucide-react";

export type EntityKind = "voice_actor" | "staff" | "studio";

type Props = {
  kind: EntityKind;
  entityId: number;
  name: string;
  image?: string | null;
  link?: string | null;
  initialFavorite?: boolean;
  isLoggedIn: boolean;
  compact?: boolean;
};

export function FavoriteEntityButton({
  kind,
  entityId,
  name,
  image,
  link,
  initialFavorite = false,
  isLoggedIn,
  compact = false,
}: Props) {
  const [favorite, setFavorite] = useState(initialFavorite);
  const [busy, setBusy] = useState(false);
  const pathname = usePathname();
  const label = favorite ? "Hapus favorit" : "Tambah favorit";

  const classes = `inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
    favorite
      ? "border-[var(--primary)]/40 bg-[var(--primary-soft)] text-[var(--primary-strong)]"
      : "border-[var(--border)] bg-[var(--bg-elev)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
  } ${compact ? "" : "w-full"}`;

  if (!isLoggedIn) {
    return (
      <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={classes} title="Login untuk menyimpan favorit">
        <Heart size={14} /> {compact ? null : "Favorit"}
      </Link>
    );
  }

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/entity-favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, entityId, name, image: image ?? null, link: link ?? null }),
      });
      if (res.ok) {
        const data = (await res.json()) as { favorite: boolean };
        setFavorite(data.favorite);
      }
    } catch {
      // Biarkan status sebelumnya jika gagal.
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={() => void toggle()} disabled={busy} className={classes} title={label}>
      <Heart size={14} className={favorite ? "fill-[var(--primary)] text-[var(--primary)]" : ""} />
      {compact ? null : favorite ? "Favorit" : "Simpan"}
    </button>
  );
}
