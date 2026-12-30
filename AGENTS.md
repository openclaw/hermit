# AGENTS

These instructions apply to this repo.

- Use Carbon components v2 (`TextDisplay`, `Container`, `Section`) instead of `content` or embeds.
- Register new commands/listeners in `src/index.ts`.
- Keep automod response templates in `src/config/automod-messages.json`.
- Commands must declare integration types/interaction contexts explicitly: snippet commands should allow user installs, moderation commands must stay guild-only.
- Use `bun`/`bunx` for package and script commands; do not use pnpm.
- Keep form definitions config-driven in root `forms.config.ts`; no backoffice UI.
- `forms.config.ts` is the production source of truth for form IDs, copy, review channels, and accept/deny actions; keep actions wired before calling forms prod-ready.
- Put shared Forms types in `src/forms/types.ts`; do not define config types in `forms.config.ts`.
- Prefer React SSR for web pages; avoid hand-built HTML strings for substantial views.
- For Discord review messages, use Carbon components/buttons instead of raw component payload objects.
- Cloudflare Builds deploys `main`; do not manually run prod deploys unless explicitly asked. Push to `main` after verification and let Cloudflare deploy.

## Pull requests

- Keep **Allow edits from maintainers** enabled for every PR so maintainers can help update the branch when needed.

## Source comments

- Omit explanatory source comments by default. Use clear names, types and focused tests instead of prose.
- Do not add PR-history notes (`#12345`, "removed old code"), test step narration, regex restatements, or fake/detached `// SAFETY:` labels.
- Never add `@ts-ignore` or `@ts-nocheck` (use `@ts-expect-error` only for negative type tests). Lint disables must name explicit rule(s); never add blanket disables.
- Preserve legal notices, shebangs, consumer-verified machine directives, type tags and public API contract docs. External OS, vendor or protocol constraints that cannot be encoded in code or tests require reviewer verification — do not invent comment tag bypasses.
