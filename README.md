# Domo

Nx monorepo for a personal finance app.

```
apps/api              NestJS API
apps/web              Angular 22 app
libs/api-interfaces   Shared DTOs
libs/ui               Design system
```

## Serve

```sh
npx nx serve web
```

Angular runs at [http://localhost:4200](http://localhost:4200) and proxies `/api` to the Nest app on port 3000.
