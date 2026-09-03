---
name: lint-format
description: Lint, format, and verify Domo code with Oxlint, Prettier, and the Vite build. Use when the user asks to lint, format, fix style, or when creating commits so changes compile and follow project patterns.
---

# Lint and Format

Run formatting, lint, and a compile check on the files in play. Fix what can be auto-fixed. Stop and report anything that needs a human.

Use this skill on its own (`lint`, `format`, `fix the style`) and as a required gate before commits (see [split-commits](../split-commits/SKILL.md)).

## Commands

| Check        | Command                                            |
| ------------ | -------------------------------------------------- |
| Format       | `npm run format` or `npx prettier --write <files>` |
| Check format | `npm run format:check`                             |
| Lint         | `npm run lint`                                     |
| Build        | `npm run build`                                    |

## Workflow

```
Lint / format:
- [ ] Format changed files
- [ ] Lint
- [ ] Build
- [ ] Pattern pass
```

### Step 1: Format

```bash
npx prettier --write .
```

Prefer listing only the files in play when the change set is small. Re-read any file Prettier rewrote.

### Step 2: Lint

```bash
npm run lint
```

Fix reported issues in source and re-run. Do not pass `--no-verify` to git.

### Step 3: Build

```bash
npm run build
```

A red build blocks commits.

### Step 4: Pattern pass

- No `any`
- Supabase only through `src/lib/supabase.ts`
- Never commit `.env` or keys
- Prefer `undefined` over `null` for new app state (the Supabase client may be `null` when unset)
- Money as integer cents, never JS floats
- Blank line after grouped declarations, before `return`, and between logical blocks

### Step 5: Report

```
## Lint / format

- Format: pass | fixed N files | fail
- Lint: pass | fail
- Build: pass | fail
- Patterns: pass | fail
```

If anything failed and this run is a commit gate, **do not commit**.

## Safety

- Never commit `.env`, secrets, or credentials
- Never skip hooks to get a red lint/build through
- Do not expand the change with drive-by refactors
