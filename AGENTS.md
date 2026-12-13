# Repository workflow

Prepare changes and create local test branches as needed. Get explicit authorization for each action: commit, push, or open a pull request. Ask before taking any prerequisite action the user hasn’t authorized.

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit subjects and PR titles.

## Before pushing

1. If there are uncommitted changes, ask how to handle them before proceeding.
2. Review the outgoing diff. A local `yarn build` is only needed when the change warrants verifying the Next.js production build, such as a change to the app or its build configuration. Skip it for changes such as repository documentation that cannot affect the build.
3. If a build is needed, get the user's approval before running it. Check that PostgreSQL is reachable at the local host and port configured for the app, then run `yarn build` from `app/` as the final check before pushing. If PostgreSQL is unavailable or the build fails, report the blocker and hold the push.

## Pull requests

- Describe what changed and how it was verified. Use the `pr` skill to draft the body and `humanizer` to edit it, when available. Otherwise, write a brief body directly.
- Check the [repository's GitHub issues](https://github.com/mobeigi/mobeigi.com/issues) for a match. Before adding a closing line such as `Fixes #123`, confirm with the user that the PR resolves that specific issue.

## Skipping production deployment

Use `[skip deploy]` only when the entire PR or direct push clearly has no production impact (for example, README edits, comments, or local development tooling).

- **PR:** Add the marker on its own line in the description. GitHub copies the description into the default squash commit body.
- **Direct push to `main`:** Put the marker on its own line in the head commit body.

The [deploy workflow](.github/workflows/deploy.yml) reads the head commit message on `main`. The marker skips the production deploy job; lint and tests still run.
