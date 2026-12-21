# Animori

**Anime + Memory**

I'm so much in love with anime, so I decided to try building a website inspired by MyAnimeList (MAL), mixed with a little bit of my own experience.

Have you ever watched a random anime clip or heard a quote and wondered, *"Wait, what anime is this from?"* Well, I've had that experience more times than I can count. Sometimes, finding the title of an anime can be surprisingly difficult.

And that's one of the reasons why I started this little project.

Welcome to **Animori** — a combination of *Anime* and *Memory*.

Here, you can:
- 🔍 Search and discover anime titles.
- ⭐ Rate anime based on your experience.
- 🔖 Bookmark anime you want to keep track of.
- 📚 Explore and keep your anime memories in one place.

This project is still a work in progress, and I know there's a lot more I can improve. Maybe someday, I'll take Animori online so people from all around the world can access and enjoy it too.

---

## ✨ Features

- **Discover & Filter (`/`, `/search`):** Browse trending, seasonal, and popular anime, or filter by keyword, genre, format (`TV`, `Movie`, `OVA`, `ONA`, `Special`), and sort order.
- **Find Anime from a Screenshot (`/trace`):** Upload an anime screenshot to identify the title, episode, and timestamp using image matching.
- **Rich Anime Details (`/anime/[id]`):** View synopsis, studio info, relations (sequels, prequels, spin-offs), voice actors, staff, and opening/ending theme songs.
- **Watchlist & Episode Progress:** Track anime under *Plan to Watch*, *Watching*, *Completed*, *On Hold*, or *Dropped*, and log watched episode counts.
- **Ratings & Favorites:** Rate overall anime and individual episodes, plus bookmark favorite anime, voice actors, staff, and studios (`/studio/[id]`).
- **Personal Profile & Content Preferences (`/profile`):** Manage your stats, saved lists, birth year/month settings, blocked genres, and blur controls for explicit content.
- **Light & Dark Mode:** Built-in theme switcher persisted in the browser.

## 🛠️ Built With

Honestly, this is my first time working with TypeScript, so I'm still learning and figuring things out along the way. It's been a fun experience so far!

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/)
- **Database & ORM:** [Prisma](https://www.prisma.io/) with SQLite (local default)
- **Auth & Validation:** JWT via [`jose`](https://github.com/panva/jose), [`bcryptjs`](https://github.com/dcodeIO/bcryptjs), and [`zod`](https://zod.dev/)

## 🌐 External APIs Used

- **[AniList GraphQL API](https://anilist.co/)** — Anime catalog, search, metadata, relations, staff, voice actors, and studios.
- **[trace.moe API](https://trace.moe/)** — Reverse image search for identifying anime from screenshots.
- **[Jikan API v4](https://jikan.moe/)** — Opening and ending theme songs (with AniList tag fallback).

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ and npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Animori
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Copy `.env.example` to `.env` and set a strong `AUTH_SECRET`:
   ```bash
   cp .env.example .env
   ```
   ```env
   DATABASE_URL="file:./dev.db"
   AUTH_SECRET="replace-with-a-long-random-secret"
   ```

4. **Initialize the local SQLite database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📜 Available Scripts

- `npm run dev` — Start the development server.
- `npm run build` — Generate Prisma Client and build for production.
- `npm run start` — Start the production server.
- `npm run lint` — Run ESLint.

## 🙏 Thanks for Stopping By!

Feel free to explore, try things out, and see what you can do with it. Feedback and suggestions are always welcome! ♡