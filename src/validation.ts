/** Ignore top-level fenced code blocks when scanning changelog headings. */
export function markdownLines(content: string): string[] {
  let fence: string | undefined;
  return content.split(/\r?\n/).map(line => {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
      return '';
    }
    if (marker && (marker[1][0] === '~' || !marker[2].includes('`'))) { fence = marker[1]; return ''; }
    return line;
  });
}
export function isSemVer(value: string): boolean {
  const m = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(value);
  return !!m && m[0] === value && (!m[4] || m[4].split(".").every(p => !/^[0-9]+$/.test(p) || p === "0" || !p.startsWith("0")));
}
export function validateRelease(version: string, changelog: string) {
  const diagnostics: string[] = [];
  if (!isSemVer(version)) diagnostics.push("INVALID_VERSION");
  if (!markdownLines(changelog).some(line => /^##\s+/.test(line) && line.replace(/^##\s+/, "").trim() === "Unreleased")) diagnostics.push("MISSING_UNRELEASED");
  return { ok: diagnostics.length === 0, diagnostics };
}
