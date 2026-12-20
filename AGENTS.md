# Repository workflow

## Local development

- Use a 375 × 667 CSS px viewport as the mobile compatibility baseline.
- For changes that could affect mobile behavior, suggest testing on a real phone on the same local network. From `app/`, run `yarn dev -H <LAN_IP>` with the machine's Wi-Fi or Ethernet IP. Share the `Network` URL and ask the user to verify the changed behavior and hot reload.
- Use `mobeigi-com-mcp` only when the user explicitly asks to use it for production or grants permission for production use. If the user asks to use it for local development, explain that it connects to production and use local tooling instead.

## Component styling

- Use styled-components for component styles. Share component-local values through constants or styled-component props instead of defining new CSS custom properties.
- Add CSS custom properties only to the existing `--theme-*` and `--highlightjs-*` collections when working on themes or syntax highlighting.

## Unit tests

- Add or update Jest unit tests when new or changed behavior can be meaningfully tested in isolation. Prioritize regression tests for bug fixes and relevant edge cases in the code you change.

## Git

- Prepare changes and create local test branches as needed.
- Get explicit authorization for each action: commit, push, or open a pull request. Ask before taking any prerequisite action the user hasn’t authorized.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit subjects and PR titles.

## Before pushing

- If there are uncommitted changes, ask how to handle them before proceeding.
- Review the outgoing diff. If it could affect the Next.js production build, verify that the app’s configured local PostgreSQL instance is reachable, then run `yarn build` from `app/` as the final pre-push check. Run these checks without asking for separate approval. If either fails, report the blocker and hold the push.

## Pull requests

- Describe what changed and how it was verified. Use the `pr` skill to draft the body and `humanizer` to edit it, when available. Otherwise, write a brief body directly.
- Check the [repository's GitHub issues](https://github.com/mobeigi/mobeigi.com/issues) for a match. Before adding a closing line such as `Fixes #123`, confirm with the user that the PR resolves that specific issue.

## Skipping production deployment

- Use `[skip deploy]` only when the entire PR or direct push clearly has no production impact, such as README-only edits.
- For a PR, add the marker on its own line in the description. GitHub copies the description into the default squash commit body.
- For a direct push to `main`, put the marker on its own line in the head commit body.
- The [deploy workflow](.github/workflows/deploy.yml) reads the head commit message on `main`. The marker skips production deployment; lint and tests still run.
