import {checkRelease} from './check.js';
export function runCli(args: string[], read: (path:string)=>string) {
  if (args.length === 1 && args[0] === '--help') return {exitCode:0,output:'Usage: releasekit check VERSION CHANGELOG [--require-changes]'};
  if (args[0] !== 'check' || !args[1] || !args[2] || args.length > 4 || (args.length === 4 && args[3] !== '--require-changes')) return {exitCode:2,output:JSON.stringify({error:'INVALID_ARGUMENTS'})};
  try {
    const result = checkRelease({version:args[1],changelog:read(args[2]),requireChanges:args[3]==='--require-changes'});
    return {exitCode:result.ok?0:1,output:JSON.stringify(result)};
  } catch { return {exitCode:2,output:JSON.stringify({error:'INPUT_READ_FAILED'})}; }
}
