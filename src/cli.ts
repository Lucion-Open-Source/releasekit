import {checkRelease} from './check.js';
const usage = 'Usage: releasekit check VERSION CHANGELOG [--require-changes] [--package PACKAGE_JSON]';
const failure = (error: string, path?: string) => ({exitCode:2,output:JSON.stringify({error,path})});
/** Options may come in any order, once each; undefined means the arguments are invalid. */
function parseOptions(args: string[]): {requireChanges: boolean; packagePath?: string} | undefined {
  let requireChanges = false;
  let packagePath: string | undefined;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--require-changes' && !requireChanges) requireChanges = true;
    else if (args[i] === '--package' && packagePath === undefined && args[i + 1] && !args[i + 1].startsWith('--')) packagePath = args[++i];
    else return undefined;
  }
  return {requireChanges, packagePath};
}
export function runCli(args: string[], read: (path:string)=>string) {
  if (args.length === 1 && args[0] === '--help') return {exitCode:0,output:usage};
  const [command, version, changelogPath, ...rest] = args;
  const options = parseOptions(rest);
  if (command !== 'check' || !version || !changelogPath || !options) return failure('INVALID_ARGUMENTS');
  const {requireChanges, packagePath} = options;
  let path = changelogPath;
  let changelog: string;
  let packageText: string | undefined;
  try {
    changelog = read(path);
    if (packagePath !== undefined) packageText = read(path = packagePath);
  } catch { return failure('INPUT_READ_FAILED', path); }
  let packageJson: {version?: unknown} | undefined;
  if (packageText !== undefined) {
    try { packageJson = JSON.parse(packageText); } catch { return failure('INVALID_PACKAGE_JSON', packagePath); }
    if (typeof packageJson !== 'object' || packageJson === null || Array.isArray(packageJson)) return failure('INVALID_PACKAGE_JSON', packagePath);
  }
  const result = checkRelease({version,changelog,requireChanges,packageJson});
  return {exitCode:result.ok?0:1,output:JSON.stringify(result)};
}
