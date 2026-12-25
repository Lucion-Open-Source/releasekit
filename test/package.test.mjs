import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {runCli} from '../dist/cli.js';
const files={'CHANGELOG.md':'## [Unreleased]\n- new\n','empty.md':'## [Unreleased]\n'};
const run=(pkg,args=['check','1.0.0','CHANGELOG.md','--package','package.json'])=>{
  const all={...files,'package.json':pkg};
  const {exitCode,output}=runCli(args,path=>{if(all[path]===undefined) throw Error('missing');return all[path];});
  return [exitCode,JSON.parse(output)];
};
const failed=(...diagnostics)=>[1,{ok:false,diagnostics}];

test('matching package version',()=>assert.deepEqual(run('{"version":"1.0.0"}'),[0,{ok:true,diagnostics:[]}]));
test('different package version',()=>{
  for(const version of ['1.0.1','v1.0.0','1.0.0+build']) assert.deepEqual(run(JSON.stringify({version})),failed('PACKAGE_VERSION_MISMATCH'),version);
});
test('package without a version string',()=>{
  for(const pkg of ['{}','{"version":1}','{"version":null}']) assert.deepEqual(run(pkg),failed('MISSING_PACKAGE_VERSION'),pkg);
});
test('unusable package file is an input error naming the file',()=>{
  for(const pkg of ['','{','null','[]','"1.0.0"']) assert.deepEqual(run(pkg),[2,{error:'INVALID_PACKAGE_JSON',path:'package.json'}],pkg);
  assert.deepEqual(run(undefined),[2,{error:'INPUT_READ_FAILED',path:'package.json'}]);
  assert.deepEqual(run('{}',['check','1.0.0','nope.md','--package','package.json']),[2,{error:'INPUT_READ_FAILED',path:'nope.md'}]);
});
test('package file is only read when asked for',()=>
  assert.deepEqual(run(undefined,['check','1.0.0','CHANGELOG.md']),[0,{ok:true,diagnostics:[]}]));
test('options combine in either order',()=>{
  for(const options of [['--require-changes','--package','package.json'],['--package','package.json','--require-changes']])
    assert.deepEqual(run('{"version":"2.0.0"}',['check','1.0.0','empty.md',...options]),failed('MISSING_CHANGE_ENTRY','PACKAGE_VERSION_MISMATCH'));
});
test('malformed options',()=>{
  for(const options of [['--package'],['--package','--require-changes'],['--package',''],['--package','package.json','--package','package.json'],['--require-changes','--require-changes'],['--unknown'],['package.json']])
    assert.deepEqual(run('{"version":"1.0.0"}',['check','1.0.0','CHANGELOG.md',...options]),[2,{error:'INVALID_ARGUMENTS'}],options.join(' '));
});
test('real process reads this repository',()=>{
  const cli=version=>spawnSync(process.execPath,['bin/cli.mjs','check',version,'examples/CHANGELOG.md','--package','package.json'],{encoding:'utf8',timeout:5000});
  const mismatch=cli('99.0.0');
  assert.equal(mismatch.status,1);
  assert.deepEqual(JSON.parse(mismatch.stdout).diagnostics,['PACKAGE_VERSION_MISMATCH']);
});
