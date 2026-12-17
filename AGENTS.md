# Working on this repo

Built from the Valxel template for a product's end-to-end acceptance tests (Playwright, Vitest). README.md explains the design; this file is
what to know before changing it.

## Commands

```bash
npm ci
npm test                     # the fixtures' own tests
npm run catalog              # after adding or changing tests
```

Run them before you call a change done.

## Where a change goes

| To change                            | Edit                                                                                                                         |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| A feature's acceptance tests         | a folder per feature under `tests/` (the template's `greetings/` example isn't in a product's repo: `.valxel/examples.yaml`) |
| Fixtures (API, Kafka, screens)       | `src/fixtures.ts`, `src/kafka.ts`, `src/screens.ts`                                                                          |
| Which tests cover which requirements | `catalog.json` (`npm run catalog` regenerates it)                                                                            |

## Conventions

- Each test names the requirement it covers; `npm run catalog` after any change.
- Tests run against a deployed environment with synthetic data only; never real people's records.
- Wait for outcomes with `eventually`, never fixed sleeps.

## Don't edit

- `.github/workflows/security.yml` and `.github/scripts/`: managed by the platform.
