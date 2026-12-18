export function isSemVer(value: string): boolean {
  const m = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(value);
  return !!m && m[0] === value && (!m[4] || m[4].split(".").every(p => !/^[0-9]+$/.test(p) || p === "0" || !p.startsWith("0")));
}
export function validateRelease(version: string, changelog: string) {
  const diagnostics: string[] = [];
  if (!isSemVer(version)) diagnostics.push("INVALID_VERSION");
  if (!changelog.split(/\r?\n/).some(line => /^##\s+/.test(line) && line.replace(/^##\s+/, "").trim() === "Unreleased")) diagnostics.push("MISSING_UNRELEASED");
  return { ok: diagnostics.length === 0, diagnostics };
}
