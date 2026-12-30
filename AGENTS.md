# DOF Launch

## Releases

1. On a branch from `main`, run `npm version X.Y.Z --no-git-tag-version` (updating both `package.json` and `package-lock.json`).
2. Run `npm run verify` and open the release PR. The developer tags the merge commit on `main` (`vX.Y.Z`); the tag workflow verifies the tag is on `origin/main` and matches `package.json` / `package-lock.json`, generates release notes, builds the Windows setup and portable executables plus `SHA256SUMS`, and publishes to GitHub Releases.
