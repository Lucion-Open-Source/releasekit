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
/** Text of a level-two heading, without optional closing hashes; undefined for any other line. */
function levelTwoHeading(line: string): string | undefined {
  if (!/^##\s/.test(line)) return undefined;
  const text = line.slice(2).trim();
  // Scan by hand: a trailing-hash regex backtracks quadratically on long lines.
  let end = text.length;
  while (end > 0 && text[end - 1] === '#') end--;
  if (end === 0) return '';
  return end < text.length && /\s/.test(text[end - 1]) ? text.slice(0, end).trimEnd() : text;
}
/** Matches Unreleased, [Unreleased], [Unreleased](url) and [Unreleased][ref]. */
export function isUnreleasedHeading(line: string): boolean {
  const text = levelTwoHeading(line);
  return text !== undefined && /^(?:Unreleased|\[Unreleased\](?:\([^()]*\)|\[[^[\]]*\])?)$/.test(text);
}
/** Version named by a release heading such as "1.0.0", "v1.0.0 - DATE" or "[1.0.0](url) (DATE)". */
export function releasedVersion(line: string): string | undefined {
  const text = levelTwoHeading(line);
  const version = text && /^(?:\[v?([^\s[\]]+)\]|v?([^\s[\]()]+)(?=\s|$))/.exec(text);
  const value = version ? version[1] ?? version[2] : undefined;
  return value !== undefined && isSemVer(value) ? value : undefined;
}
/** SemVer precedence ignores build metadata, so 1.0.0+a and 1.0.0+b are the same release. */
const withoutBuild = (version: string) => version.split('+')[0];
export function validateRelease(version: string, changelog: string) {
  const diagnostics: string[] = [];
  const lines = markdownLines(changelog);
  const validVersion = isSemVer(version);
  if (!validVersion) diagnostics.push("INVALID_VERSION");
  if (!lines.some(isUnreleasedHeading)) diagnostics.push("MISSING_UNRELEASED");
  if (validVersion && lines.some(line => {
    const released = releasedVersion(line);
    return released !== undefined && withoutBuild(released) === withoutBuild(version);
  })) diagnostics.push("VERSION_ALREADY_RELEASED");
  return { ok: diagnostics.length === 0, diagnostics };
}
