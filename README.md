# Lucion ReleaseKit

Local-first release validation toolkit.

Status: Phase 00 foundation. No working CLI or published package yet.

Licensed under [Apache-2.0](LICENSE).

## Development preview

Unreleased review branch; not an npm release. Requires Node.js 22 or later.

```sh
npm ci --ignore-scripts
npm test
node bin/cli.mjs check 1.0.0 CHANGELOG.md --require-changes
```

Use `node bin/cli.mjs --help` for syntax. JSON results contain `ok` and `diagnostics`; exit codes: 0 success, 1 validation failure, 2 usage or input error. Inputs are local UTF-8 files up to 1 MiB. No network requests or telemetry.

Changelog checks recognize an exact Unreleased level-two heading and optional bullet entries, ignoring top-level fenced examples. This is not a complete Markdown parser.
