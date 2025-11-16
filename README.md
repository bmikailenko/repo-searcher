# GitHub Repo Search (React + TypeScript + Vite)

Fast, minimal app to search GitHub repositories with pagination, custom CSS, caching and debounced input.

## Run locally

```bash
bun i
bun run dev
```

Then open `http://localhost:5173`.

## Avoiding GitHub rate limits (403)

Unauthenticated GitHub Search is heavily rate-limited. Use a token:

1) Create a token
- Go to GitHub → Settings → Developer settings → Personal access tokens (classic)
- Generate new token (classic). Scopes: none required for public search (you can leave all unchecked).

2) Use the token (pick one)
- Create a `.env` file in project root:
  ```
  VITE_GITHUB_TOKEN=ghp_yourTokenHere
  ```
  Restart the dev server.
- Or set it temporarily in the browser console (development only):
  ```js
  localStorage.setItem('gh_token', 'ghp_yourTokenHere');
  // Refresh the page
  ```

Security note: never commit tokens. `.env` is gitignored by default; if not, add it.

## Features

- TypeScript + React 18 + Vite
- Debounced query input for snappy UX
- Client-side response cache (1 minute TTL)
- Accessible pagination with page window and ellipses
- Simple custom CSS design, responsive layout
- Skeleton loading, graceful empty and error states
 - Paste a repo URL or owner/name to open a single repo (e.g., `https://github.com/facebook/react` or `facebook/react`)

## Notes

- GitHub Search caps pagination at 1,000 results; the UI reflects this.
- Unauthenticated requests are rate-limited by GitHub. Add a token via browser extension or tweak `fetch` headers locally if needed.


