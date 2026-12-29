@AGENTS.md

# Frontend (Next.js App Router)

- Pages: `src/app/` (`/` landing, `/w/[slug]` public viewer + OG image). Keep pages thin; logic goes in features.
- Features: `src/features/{landing,builder,viewer,templates}/` with `components/` and `types/` inside each.
- Shared: `src/components/` (providers, GA), `src/lib/` (`utils.ts` has `cn()`, `analytics.ts` has GA4 events).
- Server state: TanStack Query. Local UI state: React state. No global store.
- Imports use the `@/` alias for `src/`.

## Templates (plugins)

- Each template is one file in `src/features/templates/templates/<id>.tsx` with a default export taking `TemplateProps` (`src/features/templates/types/index.ts`).
- Register it in `src/features/templates/registry/index.ts` with `lazy(() => import(...))`.
- Reuse `components/animations/` (AmbientGlow, FloatingParticles) and `WishletBranding`.
- Use `/new-template` to add one.

## Festival looks

- A pack in `src/features/festivals/packs/` with a `scene` (landscape, treeline, feature art, `effect`) gets the full illustrated site: hero, header, feature card, steps, gift band, footer, app home. Packs without one use the simpler decor panel. Christmas (`effect: "snow"`) and New Year (`effect: "fireworks"`) are the references; a new `effect` needs its cap, backdrop, steps and closing band.
- To give another occasion this look: draw its art with the helpers in `scripts/festive-art/` into `public/festive/<id>/`, then add `scene` to its pack.
- In art used by a story card, use `fill-opacity`, never `opacity`: each `opacity` becomes its own layer and the edge render takes 20s instead of 2s.
- `SceneCap` puts snow on every card and button, but confetti only on main buttons: pass `snowOnly` on secondary elements.
- The Android app opens with `FestivalIntro` (web code, live at once). Its launcher icon and launch screen come from `AppIconPlugin`: a new festival needs an alias, icon and `AppTheme.NoActionBarLaunch.<Name>` style there, so a new APK.
- Test a look with `?festival=<id>`.

## Next.js 16 note

APIs differ from older versions (async `params`, etc.). When unsure, grep `node_modules/next/dist/docs/` for the specific API instead of guessing.
