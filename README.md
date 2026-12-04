# PlaylistConverter

Convert, sync, build and manage playlists across Spotify, YouTube and Deezer.

**Live app:** https://playlistconverter-9lcb.onrender.com

## Features

- **Convert** a playlist from one service to another, from your library or a pasted link. Tracks that cannot be found are counted.
- **Sync** one playlist to another, with the option to remove extra tracks.
- **Build** a new playlist from up to 5 searched tracks, on one or more services.
- **Manage** playlists and their tracks, and edit playlist settings.
- **Accounts** with email sign-in; each service is connected through OAuth.

Conversion, sync and build run during the web request, so no queue worker is needed.

## Stack

Laravel 12 (PHP 8.2+), Inertia, React with TypeScript, Tailwind CSS 4, Vite and PostgreSQL.

## Run locally

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
composer run dev
```

## Environment variables

| Variable | Notes |
| --- | --- |
| `APP_KEY` | From `php artisan key:generate --show` |
| `APP_ENV`, `APP_DEBUG`, `APP_URL` | `production`, `false` and the public URL when deployed |
| `DB_CONNECTION` | `pgsql` |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | On Neon, use the direct host, not the `-pooler` one |
| `SESSION_DRIVER`, `CACHE_STORE` | `database` |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REDIRECT_URI` | Redirect: `<APP_URL>/auth/spotify/callback` |
| `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REDIRECT_URI` | Redirect: `<APP_URL>/auth/youtube/callback` |
| `DEEZER_CLIENT_ID`, `DEEZER_CLIENT_SECRET`, `DEEZER_REDIRECT_URI` | Redirect: `<APP_URL>/auth/deezer/callback` |

Register each redirect URI in that service's developer console.

## Deploy to Render

1. Create a **Web Service** from the GitHub repository, with **Docker** as the runtime.
2. Add the environment variables above.
3. Run `php artisan migrate --force` against the database when migrations change. The container does not run them.

The container listens on the `PORT` that Render provides.
