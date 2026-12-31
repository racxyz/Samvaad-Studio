# Contributing to Samvaad Studio

Start with the local setup in [README](README.md). Open a focused pull request against master. Explain who benefits, the behavior before and after, and what you tested.

## Translate the interface

1. In words.js, copy the English entry and use the appropriate language tag. Keep the order of all 12 pipe-separated labels. Use the language’s own name for the first field.
2. Ask a fluent speaker to verify the consent text and recording controls. Check the writing direction in app.js and try a narrow viewport. Some additional prompts still use the Hindi/English helper.
3. Run the test command below. Use the language picker, reload and verify that the selection persists.

## Test a change

Run `node --test tests/studio.test.cjs` from the root with Node.js 20+. Follow [release checks](docs/checks.md). Every release needs a new version from `node scripts/release.mjs`, or installed copies will not see it. Add new runtime files to sw.js and android/build.sh. Avoid changes that interrupt active calls or erase recordings.

For a bug report, include browser, device, language, recording mode, duration and reproducible steps. Use simulated media. Never attach real interviews, room codes, personal details, credentials or signing keys. See [SECURITY.md](SECURITY.md) for sensitive issues.
