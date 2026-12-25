# URL shortener UI

Next.js frontend for [url-shortener-api](https://github.com/Pratham-cpp/url-shortener-api). It talks to the
backend only through the REST API under `/api/v1`.

## Run locally

Start the API first (see its README), then:

```bash
cp .env.example .env.local
npm install
npm run dev        # http://localhost:3000
```

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`

## Design notes

- **The access token is kept in memory only,** in one variable in `src/lib/api.ts`. A script injected into the page finds nothing in `localStorage`. After a reload, the HttpOnly refresh cookie gets a new token.
- **Expired tokens are renewed in one place.** On a 401, `api()` refreshes once and repeats the request. Simultaneous requests share one refresh, because each refresh token works only once.
- **No state library or component kit.** Two small hooks, `useAuth` and `useApi`, cover what this app needs.
