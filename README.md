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
- **The bar chart is plain SVG.** One chart does not justify a chart library. The same numbers are available as a table below it.
- **A slow first answer is explained.** The free backend sleeps when idle, so a waiting page says that the server is starting up.

## Deployment

On [Vercel](https://vercel.com/docs/plans/hobby)'s free Hobby plan, which is for non-commercial use.
GitHub Actions deploys `main` only after the tests pass. Without the secrets below it skips the deploy.

1. Create the project with `npx vercel link`. Do **not** connect the Git repository in Vercel, because Vercel would then deploy without waiting for the tests.
2. In the project's settings, add `NEXT_PUBLIC_API_URL` for Production: the address of the API, without a trailing slash. It is built into the page, so a change needs a new deploy.
3. Create a token at <https://vercel.com/account/tokens>. The two ids are in `.vercel/project.json`.
   ```bash
   gh secret set VERCEL_TOKEN
   gh secret set VERCEL_ORG_ID
   gh secret set VERCEL_PROJECT_ID
   ```
4. Push to `main`, then set `UI_ORIGIN` on the API to the site's address. Until then the browser blocks its requests.

## Related repositories

- [url-shortener-api](https://github.com/Pratham-cpp/url-shortener-api): the backend, with the architecture diagram
- [rate-limiter](https://github.com/Pratham-cpp/rate-limiter): the rate limiting library the backend uses
