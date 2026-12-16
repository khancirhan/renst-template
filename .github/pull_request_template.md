## What and why

<!-- One or two sentences: what changes for the person using the app, and why. -->

## Checklist

- [ ] `pnpm check` passes locally
- [ ] Each changed endpoint has its e2e spec; each changed screen has its MSW mock and screen test
- [ ] The contract (`packages/<app>-schemas`) and the mock agree with the API: fields, status codes, copy
- [ ] Breaking API change? `CLIENT_VERSION` bumped (`docs/api-contracts.md` › Breaking changes)
- [ ] New permission keys are in `PERMISSIONS`, the seed and `mocks/session-mock.ts`
- [ ] New convention? The docs and a `docs/DECISIONS.md` entry are in this PR
- [ ] No new dependency, or it was agreed (`CLAUDE.md` › Standing rules)
- [ ] No secrets, tokens or personal data in code, logs or fixtures

## How to check it

<!-- Steps a reviewer can follow, or the tests that cover it. -->
