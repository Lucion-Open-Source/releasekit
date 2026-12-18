import {validateRelease, markdownLines} from './validation.js';
export function checkRelease(input: {version: string; changelog: string; requireChanges?: boolean}) {
  const result = validateRelease(input.version, input.changelog);
  const diagnostics = [...result.diagnostics];
  if (input.requireChanges) {
    const lines = markdownLines(input.changelog);
    const start = lines.findIndex(line => /^##\s+Unreleased\s*$/.test(line));
    const section = start < 0 ? [] : lines.slice(start + 1);
    const end = section.findIndex(line => /^#{1,2}\s/.test(line));
    if (!(end < 0 ? section : section.slice(0,end)).some(line => /^\s*[-*+]\s+\S/.test(line))) diagnostics.push("MISSING_CHANGE_ENTRY");
  }
  return {ok: diagnostics.length === 0, diagnostics};
}
