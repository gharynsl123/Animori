import Link from "next/link";
import Image from "next/image";
import { Search, ScanSearch, User, LogIn } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { ThemeToggle } from "./theme-toggle";
import { LogoutButton } from "./logout-button";

export async function Navbar() {
  const user = await getSessionUser();
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)]/80 bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            aria-label="Animori Beranda"
            className="flex items-center shrink-0"
          >
            <Image
              src="/logo.png"
              alt="Animori"
              width={2386}
              height={860}
              sizes="112px"
              loading="eager"
              className="brand-logo h-9 w-auto object-contain"
            />
          </Link>
          <nav className="hidden md:flex items-center gap-1 text-sm text-[var(--fg-muted)]">
            <Link href="/" className="rounded-md px-3 py-2 hover:bg-[var(--bg-muted)] hover:text-[var(--fg)] transition-colors">Beranda</Link>
            <Link href="/search" className="rounded-md px-3 py-2 hover:bg-[var(--bg-muted)] hover:text-[var(--fg)] transition-colors flex items-center gap-1.5"><Search size={15}/>Jelajah</Link>
            <Link href="/trace" className="rounded-md px-3 py-2 hover:bg-[var(--bg-muted)] hover:text-[var(--fg)] transition-colors flex items-center gap-1.5"><ScanSearch size={15}/>Cari dari Gambar</Link>
          </nav>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/search" className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-elev)] text-[var(--fg-muted)]" aria-label="Cari">
            <Search size={17} />
          </Link>
          <ThemeToggle />
          {user ? (
            <div className="flex items-center gap-2">
              <Link href="/profile" className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elev)] px-3 py-2 text-sm font-medium text-[var(--fg)] hover:bg-[var(--bg-muted)]">
                <User size={15} />
                <span className="max-w-[120px] truncate">{user.displayName}</span>
              </Link>
              <Link href="/profile" className="sm:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-elev)] text-[var(--fg-muted)]" aria-label="Profil">
                <User size={17} />
              </Link>
              <LogoutButton />
            </div>
          ) : (
            <Link href="/login" className="btn-primary !py-2 !px-3 text-sm">
              <LogIn size={15} />
              <span className="hidden sm:inline">Masuk</span>
            </Link>
          )}
        </div>
      </div>
      <div className="md:hidden border-t border-[var(--border)]/70">
        <nav className="container-shell flex items-center gap-1 py-2 text-xs text-[var(--fg-muted)] overflow-x-auto">
          <Link href="/" className="rounded-md px-2.5 py-1.5 hover:bg-[var(--bg-muted)] hover:text-[var(--fg)] whitespace-nowrap">Beranda</Link>
          <Link href="/search" className="rounded-md px-2.5 py-1.5 hover:bg-[var(--bg-muted)] hover:text-[var(--fg)] whitespace-nowrap">Jelajah</Link>
          <Link href="/trace" className="rounded-md px-2.5 py-1.5 hover:bg-[var(--bg-muted)] hover:text-[var(--fg)] whitespace-nowrap">Cari dari Gambar</Link>
          {user && <Link href="/profile" className="rounded-md px-2.5 py-1.5 hover:bg-[var(--bg-muted)] hover:text-[var(--fg)] whitespace-nowrap">Favorit Saya</Link>}
        </nav>
      </div>
    </header>
  );
}
