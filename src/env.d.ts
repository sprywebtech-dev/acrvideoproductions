/**
 * src/env.d.ts: TypeScript types for build-time environment values.
 * DEMO_BUILD is injected by astro.config.mjs (true for `npm run build:demo`).
 */
interface ImportMetaEnv {
  readonly DEMO_BUILD: boolean;
}
