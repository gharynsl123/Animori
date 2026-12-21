import type { Metadata } from "next";
import Image from "next/image";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Animori — Temukan & Simpan Anime Favoritmu",
    template: "%s | Animori",
  },
  description:
    "Animori adalah tempat untuk menjelajahi anime, melihat detail lengkap, mencari judul anime dari screenshot, dan menyimpan favoritmu.",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Script awal untuk mencegah flash tema yang salah */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('animori-theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.style.colorScheme='light';}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--fg)]">
        <ThemeProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <footer className="border-t border-[var(--border)] py-8 mt-10">
            <div className="container-shell flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--fg-muted)]">
              <div className="flex items-center gap-2">
                <Image
                  src="/icon.png"
                  alt="Animori"
                  width={24}
                  height={24}
                  sizes="24px"
                  className="h-6 w-6 rounded-md object-cover"
                />
                <span className="font-semibold text-[var(--fg)]">Animori</span>
                <span className="text-[var(--border)]">•</span>
                <span>Jelajahi dunia anime dengan tenang.</span>
              </div>
              <p className="text-xs">
                Data anime oleh <a href="https://anilist.co" target="_blank" rel="noreferrer" className="underline hover:text-[var(--fg)]">AniList</a> · Pencarian gambar oleh <a href="https://trace.moe" target="_blank" rel="noreferrer" className="underline hover:text-[var(--fg)]">trace.moe</a>
              </p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
