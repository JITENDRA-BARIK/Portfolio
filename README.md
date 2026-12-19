# Jitendra Barik — Portfolio

A responsive personal portfolio built with Next.js App Router and TypeScript. It includes a Three.js portrait treatment, motion-aware interactions, project links, and responsive layouts.

## Run locally

Use Node.js 20 or newer.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To create and serve a production build locally:

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Import `JITENDRA-BARIK/Portfolio` from the Vercel dashboard.
2. Keep the framework preset set to **Next.js** and the root directory set to `./`.
3. Leave the build command as `npm run build`; Vercel detects the npm lockfile and installs dependencies.
4. Deploy. This project does not require environment variables.

Future pushes to the connected branch will trigger Vercel deployments automatically.

## Updating content

Portfolio copy and project entries are in `app/page.tsx`. Main styles are in `app/styles.css`; the interactive portrait component is in `components/PortraitScene.tsx`; optimized portrait assets live in `public/`.
