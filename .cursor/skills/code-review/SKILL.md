---
name: code-review
description: Review code for security vulnerabilities, performance issues, architectural concerns, and database query problems. Use when reviewing pull requests, code changes, or when the user asks for a code review.
---

# Code Review

## Review Focus

Prioritize:

1. **Security**: Vulnerabilities, injection risks, auth/authz issues
2. **Performance**: N+1 queries, inefficient algorithms, memory leaks
3. **Architecture**: Design patterns, separation of concerns, maintainability
4. **Database**: Prisma usage, query optimization, transaction handling

## Review Checklist

Copy and track progress:

```
Review Progress:
- [ ] Security: Check for vulnerabilities
- [ ] Performance: Identify bottlenecks
- [ ] Architecture: Verify design patterns
- [ ] Code Organization: Check spacing and structure
- [ ] Database: Review queries and Prisma usage
```

### Security

Check for:

- **SQL injection**: Raw queries without parameterization
- **XSS**: Unsanitized user input in templates (`innerHTML`, `bypassSecurityTrust*`)
- **Auth/AuthZ**: Missing guards, exposed endpoints
- **Secrets**: Hardcoded credentials, exposed keys
- **Input validation**: Missing or weak validation
- **Money integrity**: Amounts as floats; client-trusted totals; missing server-side validation of money fields

### Performance

Look for:

- **N+1 queries**: Missing `include`/`select` in Prisma
- **Large data fetches**: Queries without pagination
- **Memory leaks**: Event listeners, subscriptions, intervals
- **Blocking operations**: Sync operations in async context
- **Inefficient algorithms**: O(n²) loops where O(n) possible
- **Angular change detection**: Untracked side effects, unnecessary dirty checks, missing `OnPush` / signal inputs on new components

### Architecture

Verify:

- **Separation of concerns**: Logic in correct layer (controller/service/repository)
- **Single responsibility**: Functions/classes do one thing
- **DRY**: No duplicated logic
- **Error handling**: Proper exceptions, logging
- **Type safety**: No `any`, proper return types
- **Nx boundaries**: Angular must not import `PrismaClient` or Nest modules; share types via `@domo/api-interfaces` only

### Code Organization

Enforce consistent spacing and visual structure:

- **Blank line after declarations**: Add empty line between variable declarations and logic (if statements, function calls, loops)
- **Blank line before returns**: Add empty line before return statements (unless function is single-line)
- **Group related declarations**: Keep related const/let declarations together, then blank line
- **Separate logical blocks**: Add blank lines between distinct logical sections within a function
- **Limit use of null**: When adding new functionality, ensure we use undefined instead of null if possible

**Bad:**

```typescript
const user = await this.userService.findOne(id);
const settings = await this.settingsService.get(user.companyId);
if (!settings.enabled) {
    throw new BadRequestException('Feature disabled');
}
return this.processUser(user, settings);
```

**Good:**

```typescript
const user = await this.userService.findOne(id);
const settings = await this.settingsService.get(user.companyId);

if (!settings.enabled) {
    throw new BadRequestException('Feature disabled');
}

return this.processUser(user, settings);
```

### Database (Prisma)

Review:

- **Query efficiency**: Use `select` to limit fields, `include` for relations
- **Transactions**: Use `$transaction` for atomic operations
- **Indexing**: Check if queries need new indexes
- **Raw queries**: Avoid unless necessary, parameterize if used
- **Connection pooling**: Ensure proper client usage
- **Looped Queries**: Avoid queries inside loops when possible
- **Money columns**: Store amounts as integer cents, never `Float` / `Decimal` used as JS number

## Feedback Format

Use severity levels:

**🔴 Critical**: Must fix before merge

- Security vulnerabilities
- Data corruption risks
- Breaking changes

**🟡 Warning**: Should fix before merge

- Performance issues
- Architectural concerns

**🟢 Suggestion**: Nice to have

- Code style improvements
- Refactoring opportunities
- Documentation enhancements

## Example Feedback

```markdown
### 🔴 Critical: SQL Injection Risk

**File**: `apps/api/src/app/app.service.ts:123`

Raw query with string interpolation:
\`\`\`typescript
await prisma.$queryRawUnsafe(\`SELECT * FROM accounts WHERE id = '\${id}'\`);
\`\`\`

**Fix**: Use the parameterized tagged template:
\`\`\`typescript
await prisma.$queryRaw\`SELECT * FROM accounts WHERE id = \${id}\`;
\`\`\`

---

### 🟡 Warning: N+1 Query Problem

**File**: `apps/api/src/app/app.service.ts:234`

Fetching related data in loop:
\`\`\`typescript
for (const account of accounts) {
  account.transactions = await prisma.transaction.findMany({ where: { accountId: account.id } });
}
\`\`\`

**Fix**: Use single query with `include`:
\`\`\`typescript
const accounts = await prisma.account.findMany({
  include: { transactions: true }
});
\`\`\`

---

### 🟢 Suggestion: Extract to Service Method

**File**: `apps/api/src/app/app.controller.ts:45`

Complex business logic in controller. Consider extracting to service method for reusability and testing.
```

## Workflow

1. **Read the changes**: Review the diff or files
2. **Run the checklist**: Go through each category
3. **Categorize findings**: Critical → Warning → Suggestion
4. **Present detailed findings**: Show each issue with full context (problem, code, fix)
5. **Present summary + selection**: Show brief count summary followed by AskQuestion tool
6. **Apply fixes**: Fix only the selected issues automatically
7. **Summarize**: Brief overview of changes made

### Interactive Review Process

**Step 1: Present Detailed Findings**

Display each issue found with full details in this format:

```markdown
### 🔴 Critical: [Issue Title]

**Files**: `path/to/file.ts:line-range`, `other/file.ts:line-range`

**Problem**: [2-3 sentence explanation of what's wrong and why it's an issue]

**Current Code**:
\`\`\`typescript
[problematic code snippet]
\`\`\`

**Fix**: [Explanation of how to fix it]

\`\`\`typescript
[corrected code snippet]
\`\`\`

---
```

Repeat for ALL issues found. Keep each issue concise but complete.

**Step 2: Summary + Interactive Selection**

After showing all detailed findings, provide a count summary followed immediately by the AskQuestion tool:

```markdown
## Code Review Complete

Found **X issues** across Y files:

- 🔴 **N Critical** (security/data integrity issues that must be fixed)
- 🟡 **M Warnings** (performance/architecture concerns that should be fixed)
- 🟢 **K Suggestions** (optional improvements)
```

Then immediately call AskQuestion:

```typescript
AskQuestion({
    title: 'Code Review Findings - Select Issues to Fix',
    questions: [
        {
            id: 'issues-to-fix',
            prompt: 'Which issues should I fix automatically?',
            allow_multiple: true,
            options: [
                { id: 'issue-1', label: '🔴 Critical: [Brief description] - [File:Line]' },
                { id: 'issue-2', label: '🟡 Warning: [Brief description] - [File:Line]' },
                { id: 'issue-3', label: '🟢 Suggestion: [Brief description] - [File:Line]' }
            ]
        }
    ]
});
```

**Important**:

- Show detailed findings FIRST, then summary + selection
- Each option id should be unique and map to the specific issue
- Include severity emoji (🔴/🟡/🟢) in the label
- Keep labels concise but descriptive (max ~80 chars)
- Set `allow_multiple: true` to allow selecting multiple issues
- After user selects, apply ONLY the chosen fixes

## Common Patterns in This Codebase

### NestJS Controllers

- Keep thin: delegate to services
- Use DTOs from `@domo/api-interfaces` for shared shapes; keep class-validator DTOs on the API when runtime validation is needed
- Return types must be explicit

### Services

- Business logic lives here
- No direct HTTP concerns
- Inject dependencies via constructor

### Angular

- New components are standalone, `OnPush`, signal `input()` / `output()`
- UI primitives live in `@domo/ui`; pages compose them from `apps/web`
- Never import `@prisma/client` or Nest code into `apps/web` or `libs/ui`

### Prisma Queries

- Always use `select` to limit fields
- Use `include` for relations (avoid separate queries)
- Wrap multi-statement operations in `$transaction`
- Prefer `$queryRaw` tagged templates over `$queryRawUnsafe`

### Error Handling

- Throw `HttpException` or custom exceptions
- Log errors before throwing
- Include context in error messages
