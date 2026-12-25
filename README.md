# Lucion ReleaseKit

Local-first release validation toolkit.

Status: pre-alpha. The CLI works from a source checkout; there is no published package yet.

Licensed under [Apache-2.0](LICENSE).

## Development preview

Requires Node.js 22 or later.

```sh
npm ci --ignore-scripts
npm test
node bin/cli.mjs check 0.1.0-alpha.1 CHANGELOG.md --require-changes --package package.json
```

Use `node bin/cli.mjs --help` for syntax. JSON results contain `ok` and `diagnostics`; exit codes: 0 success, 1 validation failure, 2 usage or input error. A usage or input error prints `error` instead, with the `path` of the file at fault. Inputs are local UTF-8 files up to 1 MiB. No network requests or telemetry.

| Diagnostic | Meaning |
| --- | --- |
| `INVALID_VERSION` | `VERSION` is not valid SemVer. |
| `MISSING_UNRELEASED` | No level-two Unreleased heading. `## Unreleased`, `## [Unreleased]` and linked forms are accepted. |
| `MISSING_CHANGE_ENTRY` | With `--require-changes`, the Unreleased section has no bullet entry. |
| `VERSION_ALREADY_RELEASED` | The changelog already has a level-two heading for `VERSION`, such as `## [1.0.0] - 2026-01-31`. Build metadata is ignored. |
| `PACKAGE_VERSION_MISMATCH` | With `--package`, the file's `version` is not exactly `VERSION`. |
| `MISSING_PACKAGE_VERSION` | With `--package`, the file has no `version` string. |

A version lower than the latest release is accepted, because backport releases are legitimate. Run the check before renaming the Unreleased heading to the new version.

Top-level fenced examples are ignored. This is not a complete Markdown parser: headings inside HTML comments still count.
