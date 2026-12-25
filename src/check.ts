import {validateRelease, markdownLines, isUnreleasedHeading} from './validation.js';
export function checkRelease(input: {version: string; changelog: string; requireChanges?: boolean; packageJson?: {version?: unknown}}) {
  const result = validateRelease(input.version, input.changelog);
  const diagnostics = [...result.diagnostics];
  if (input.requireChanges) {
    const lines = markdownLines(input.changelog);
    const start = lines.findIndex(isUnreleasedHeading);
    const section = start < 0 ? [] : lines.slice(start + 1);
    const end = section.findIndex(line => /^#{1,2}\s/.test(line));
    if (!(end < 0 ? section : section.slice(0,end)).some(line => /^\s*[-*+]\s+\S/.test(line))) diagnostics.push("MISSING_CHANGE_ENTRY");
  }
  if (input.packageJson) {
    if (typeof input.packageJson.version !== 'string') diagnostics.push("MISSING_PACKAGE_VERSION");
    else if (input.packageJson.version !== input.version) diagnostics.push("PACKAGE_VERSION_MISMATCH");
  }
  return {ok: diagnostics.length === 0, diagnostics};
}
