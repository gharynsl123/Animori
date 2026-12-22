"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, ExternalLink, Mic2, Users } from "lucide-react";
import { FavoriteEntityButton, type EntityKind } from "@/components/favorite-entity-button";

type Character = { id: number; name: string; image: string | null };
type VoiceActor = {
  id: number;
  name: string;
  native: string | null;
  image: string | null;
  link: string | null;
  language: string | null;
  characters: Character[];
};
type StaffPerson = {
  id: number;
  name: string;
  native: string | null;
  image: string | null;
  link: string | null;
  roles: string[];
};

type Props = {
  voiceActors: VoiceActor[];
  staff: StaffPerson[];
  initialFavorites: string[];
  isLoggedIn: boolean;
};

function isJapanese(language: string | null): boolean {
  return (language ?? "").toLowerCase().includes("japan");
}

export function AnimePeople({ voiceActors, staff, initialFavorites, isLoggedIn }: Props) {
  const [showAll, setShowAll] = useState(false);
  const favorites = new Set(initialFavorites);

  const japanese = voiceActors.filter((va) => isJapanese(va.language));
  const primaryActors = japanese.length > 0 ? japanese : voiceActors;
  const visibleActors = showAll ? voiceActors : primaryActors.slice(0, 6);
  const visibleStaff = showAll ? staff : [];
  const hasMore = showAll
    ? false
    : voiceActors.length > visibleActors.length || staff.length > 0;

  return (
    <div className="space-y-8">
      {voiceActors.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--fg)]">Voice Actor</h2>
              <p className="text-sm text-[var(--fg-muted)] mt-1">
                {showAll ? "Semua pengisi suara." : "Menampilkan pengisi suara Jepang. Klik More untuk melihat semua bahasa dan staff."}
              </p>
            </div>
            {!showAll && hasMore && (
              <button type="button" onClick={() => setShowAll(true)} className="btn-secondary !py-2 !px-3 text-sm shrink-0">
                More <ChevronDown size={15} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleActors.map((va) => {
              const character = va.characters[0];
              return (
                <div key={va.id} className="card-surface p-3">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-3">
                    <Link href={`/voice-actor/${va.id}`} className="flex items-center gap-3 min-w-0 group">
                      <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-muted)]">
                        {va.image ? (
                          <Image src={va.image} alt={va.name} fill sizes="56px" className="object-cover" />
                        ) : (
                          <span className="flex h-full items-center justify-center text-xs text-[var(--fg-muted)]"><Mic2 size={18} /></span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wide text-[var(--fg-muted)]">Voice Actor</p>
                        <p className="font-medium text-[var(--fg)] truncate group-hover:text-[var(--primary)]">{va.name}</p>
                        {va.native && <p className="text-xs text-[var(--fg-muted)] truncate">{va.native}</p>}
                        {va.language && <p className="mt-1 text-[11px] text-[var(--fg-muted)]">{va.language}</p>}
                      </div>
                    </Link>

                    <div className="flex items-center justify-center">
                      <span className="h-full w-px bg-[var(--border)]" />
                    </div>

                    <div className="flex items-center gap-3 min-w-0 justify-end">
                      <div className="min-w-0 text-right">
                        <p className="text-[11px] uppercase tracking-wide text-[var(--fg-muted)]">Karakter</p>
                        <p className="font-medium text-[var(--fg)] truncate">{character?.name ?? "Karakter"}</p>
                        {va.characters.length > 1 && (
                          <p className="text-xs text-[var(--fg-muted)] truncate">+{va.characters.length - 1} peran lain</p>
                        )}
                      </div>
                      <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-muted)]">
                        {character?.image ? (
                          <Image src={character.image} alt={character.name} fill sizes="56px" className="object-cover" />
                        ) : (
                          <span className="flex h-full items-center justify-center text-xs text-[var(--fg-muted)]">?</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <FavoriteEntityButton
                      kind={"voice_actor" as EntityKind}
                      entityId={va.id}
                      name={va.name}
                      image={va.image}
                      link={va.link}
                      initialFavorite={favorites.has(`voice_actor:${va.id}`)}
                      isLoggedIn={isLoggedIn}
                    />
                    <Link href={`/voice-actor/${va.id}`} className="btn-secondary !py-1.5 !px-2.5 text-xs inline-flex items-center gap-1">
                      Lihat semua peran
                    </Link>
                    {va.link && (
                      <a href={va.link} target="_blank" rel="noreferrer" className="btn-secondary !py-1.5 !px-2.5 text-xs inline-flex items-center gap-1">
                        AniList <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {!showAll && hasMore && (
            <div className="mt-4 flex justify-center">
              <button type="button" onClick={() => setShowAll(true)} className="btn-secondary">
                More voice actor & staff <ChevronDown size={16} />
              </button>
            </div>
          )}
        </section>
      )}

      {showAll && visibleStaff.length > 0 && (
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-[var(--fg)]">Staff</h2>
            <p className="text-sm text-[var(--fg-muted)] mt-1">Sutradara, penulis, komponis, dan kru lainnya.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleStaff.map((person) => (
              <div key={person.id} className="card-surface p-3 flex gap-3">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-muted)]">
                  {person.image ? (
                    <Image src={person.image} alt={person.name} fill sizes="64px" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-xs text-[var(--fg-muted)]"><Users size={18} /></span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[var(--fg)] truncate">{person.name}</p>
                  {person.native && <p className="text-xs text-[var(--fg-muted)] truncate">{person.native}</p>}
                  <p className="mt-1 text-xs text-[var(--fg-muted)] line-clamp-2">{person.roles.slice(0, 3).join(", ")}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <FavoriteEntityButton
                      kind={"staff" as EntityKind}
                      entityId={person.id}
                      name={person.name}
                      image={person.image}
                      link={person.link}
                      initialFavorite={favorites.has(`staff:${person.id}`)}
                      isLoggedIn={isLoggedIn}
                    />
                    {person.link && (
                      <a href={person.link} target="_blank" rel="noreferrer" className="btn-secondary !py-1.5 !px-2.5 text-xs inline-flex items-center gap-1">
                        AniList <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
