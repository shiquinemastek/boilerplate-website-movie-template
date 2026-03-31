TMDB sync

1. Copy .env.example to .env.local or set the same variables in your shell.
2. Add your TMDB v3 API key to TMDB_API_KEY.
3. Run: npm run sync:tmdb
4. The script writes to src/data/mediaLibrary.tmdb.json

Notes:
- It imports paged movie and TV results rather than the entire TMDB database.
- Each item includes the TMDB ID directly from TMDB's API response.
- TV items also include a lightweight seasons array with season numbers and placeholder episode 1 so your player flow has valid defaults.
