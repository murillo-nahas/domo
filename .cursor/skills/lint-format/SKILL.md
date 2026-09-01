---
name: lint-format
description: Lint, format, and verify Domo code with ESLint, Prettier, and Nx builds. Use when the user asks to lint, format, fix style, or when creating commits so changes compile and follow project patterns.
---

# Lint and Format

Run formatting, lint, and a compile check on the files in play. Fix what can be auto-fixed. Stop and report anything that needs a human.

Use this skill on its own (`lint`, `format`, `fix the style`) and as a required gate before commits (see [split-commits](../split-commits/SKILL.md)).

## Commands

| Check | Command |
| --- | --- |
| Format uncommitted files | `npx nx format:write --uncommitted` |
| Format specific files | `npx nx format:write --files=path/a.ts,path/b.ts` |
| Check format only | `npx nx format:check --uncommitted` |
| Lint projects | `npx nx run-many -t lint --projects=<projects> --fix` |
| Lint everything | `npm run lint` or `npx nx run-many -t lint` |
| Build apps | `npx nx run-many -t build --projects=web,api` |

Map changed files to Nx projects:

- `apps/web/**` → `web`
- `apps/api/**` → `api`
- `libs/ui/**` → `ui`
- `libs/api-interfaces/**` → `api-interfaces`
- Root config only (`eslint.config.mjs`, `nx.json`, `.prettierrc`) → lint/format those files; skip project lint unless an app/lib also changed

`ui` and `api-interfaces` have no `build` target. If they changed, lint them and build the consumer (`web` and/or `api`).

## Workflow

Copy and track:

```
Lint / format:
- [ ] Format uncommitted files
- [ ] Lint affected projects (--fix)
- [ ] Build affected apps
- [ ] Pattern pass (boundaries, types, structure)
```

### Step 1: Format

```bash
npx nx format:write --uncommitted
```

If the user named specific files, pass `--files=` instead. Re-read any file Prettier rewrote before further edits.

### Step 2: Lint

```bash
npx nx run-many -t lint --projects=<projects> --fix
```

`--fix` is allowed. Do not pass `--no-verify` to git. If lint still fails after `--fix`, read the errors, fix them in source, and re-run lint.

### Step 3: Build (prove it works)

Build every app touched by the change, or that imports a touched lib:

```bash
npx nx run-many -t build --projects=web,api
```

Narrow the project list when only one side changed. A red build blocks commits.

### Step 4: Pattern pass

After tools are green, skim the formatted diff for patterns this repo expects. Fix violations in the same change; do not leave them for a later commit.

- **Nx boundaries**: `apps/web` and `libs/ui` never import Nest or `PrismaClient`. Share shapes through `@domo/api-interfaces`.
- **Selectors**: Angular components/directives use the `domo` prefix (`domo-button`, not `app-button`).
- **Types**: no `any`; explicit return types on Nest controllers and services.
- **Layers**: controllers stay thin; business rules in services; UI primitives in `@domo/ui`.
- **Spacing**: blank line after grouped declarations, before `return`, and between logical blocks. Prefer `undefined` over `null` for new code.
- **Money**: integer cents only, never JS floats.

For a full review (security, Prisma, architecture), use [code-review](../code-review/SKILL.md). This skill only enforces the mechanical + pattern gate.

### Step 5: Report

```
## Lint / format

- Format: pass | fixed N files | fail
- Lint: pass | fixed then pass | fail (list)
- Build: pass | skipped | fail (list)
- Patterns: pass | N fixes applied | fail (list)
```

If anything failed and this run is a commit gate, **do not commit**. Show the failures and fix them, or ask the user how to proceed.

## Safety

- Never commit `.env`, secrets, or credentials discovered while formatting
- Never skip hooks to get a red lint/build through
- Do not format the entire repo (`nx format:write` with no filter) unless the user asks
- Do not expand the change with drive-by refactors outside the files already in play
