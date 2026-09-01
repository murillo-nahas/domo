---
name: split-commits
description: Analyze all uncommitted git changes and group them into logical, focused Conventional Commits. Use when the user wants to split changes into separate commits, organize their work before committing, or avoid committing everything in one big batch.
---

# Split Commits

Analyze uncommitted changes and propose a logical grouping into separate, focused commits — then execute them one by one after confirmation.

## Workflow

### Step 1: Gather the diff

Run both commands to get full picture of all changed files:

```bash
git status --short
git diff HEAD --stat
```

For unstaged new files, also run:

```bash
git ls-files --others --exclude-standard
```

### Step 2: Read the actual diffs

For each changed file, read its diff to understand the nature of the change:

```bash
git diff HEAD -- path/to/file
```

For untracked files, read the file contents directly with the Read tool.

### Step 3: Group into logical commits

Analyze the changes and group them by:

- **Feature / module boundary** — changes to the same feature or module belong together
- **Type of change** — new component, refactor, bugfix, config change, style change, test, etc.
- **Dependency order** — if commit B depends on commit A, order them accordingly

**Grouping heuristics:**

- Same folder / module → likely one commit
- Unrelated modules changed for unrelated reasons → separate commits
- New files + the module that imports/declares them → same commit
- Deleted files + cleanup of their references → same commit
- Config/tooling changes → their own commit, separate from app code

**Nx project heuristics:**

- `apps/web` and `libs/ui` together only when the app change exists solely to consume a new UI primitive
- `apps/api` and `libs/api-interfaces` together when the DTO and its first consumer land in the same change
- Root Nx/tooling (`nx.json`, `package.json`, `tsconfig.base.json`) → own `chore` / `build` commit unless the file exists only to register the new project

### Step 4: Present the plan

Present the proposed commits clearly before doing anything. Format:

```
## Proposed Commits

### Commit 1 — <short description>
**Files:**
- path/to/file.ts
- path/to/file.html

**Message:** `<type>(<scope>): <summary>`

---

### Commit 2 — <short description>
**Files:**
- path/to/other.ts

**Message:** `<type>(<scope>): <summary>`
```

Then use the AskQuestion tool to let the user approve, adjust, or reorder before touching git.

```
AskQuestion({
  title: "Split Commits Plan",
  questions: [
    {
      id: "confirm",
      prompt: "How would you like to proceed?",
      options: [
        { id: "proceed", label: "Looks good — execute all commits in order" },
        { id: "adjust",  label: "I want to adjust the grouping first" },
        { id: "cancel",  label: "Cancel — don't commit anything" }
      ]
    }
  ]
})
```

If the user wants to adjust, ask them to describe the change and revise the plan before proceeding.

### Step 5: Lint, format, and verify

Before staging anything, run the [lint-format](../lint-format/SKILL.md) gate on the files in the approved plan.

1. Format those files (`npx nx format:write --files=...` or `--uncommitted`).
2. Lint the Nx projects they belong to (`npx nx run-many -t lint --projects=... --fix`).
3. Build affected apps (`web` and/or `api`) so the change compiles.
4. Pattern pass: Nx boundaries, `domo` selectors, no `any`, thin controllers, spacing rules.

If Prettier or `--fix` rewrites a file, keep it in the same commit it already belonged to and re-check `git diff --cached` later.

**Do not start Step 6 while lint, format, build, or the pattern pass is red.** Fix the issues (or ask the user) first.

### Step 6: Execute commits

For each commit in order:

1. Stage only the files for that commit:
    ```bash
    git add path/to/file1 path/to/file2
    ```
2. Verify the index matches the plan:
    ```bash
    git diff --cached --stat
    ```
3. Commit with the agreed Conventional Commit message:
    ```bash
    git commit -m "$(cat <<'EOF'
    <type>(<scope>): <summary>
    EOF
    )"
    ```
4. Confirm it succeeded with `git log -1 --oneline` before moving to the next.

After all commits, run `git log --oneline -10` and show the user the final result.

Follow the workspace git safety protocol: never update git config, never `--no-verify` unless asked, never force-push, never amend a pushed commit.

## Commit Message Format

All commit messages must use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <summary>
```

Omit `(<scope>)` when the change is workspace-wide.

### Types

- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation only
- `style` — formatting, no code change
- `refactor` — neither feature nor fix
- `perf` — performance
- `test` — adding or updating tests
- `build` — build system or dependencies
- `ci` — CI configuration
- `chore` — maintenance that does not fit the above

### Scopes

Use the Nx project or area touched:

- `web` — Angular app (`apps/web`)
- `api` — NestJS app (`apps/api`)
- `ui` — design system (`libs/ui`)
- `api-interfaces` — shared DTOs (`libs/api-interfaces`)

### Summary

After the type and optional scope, write a short, lowercase imperative sentence (no trailing period):

```
feat(ui): add button and card primitives
fix(api): return health status from root route
chore: add split-commits and code-review skills
```

Keep the first line under 72 characters. Add a body only when the why is not obvious from the subject.

## Safety Rules

- NEVER force push or amend a commit that has already been pushed to remote
- NEVER commit `.env` files, secrets, or credentials — warn the user if found in the diff
- NEVER skip pre-commit hooks (`--no-verify`) unless the user explicitly asks
- NEVER commit while lint, format, or the affected build is failing
- If a file belongs ambiguously to two groups, ask the user rather than guess
- If `git add` stages more than the intended files (e.g. a glob matched too broadly), verify with `git diff --cached --stat` before committing
