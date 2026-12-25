import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkRelease} from '../dist/check.js';
const check=(version,changelog)=>checkRelease({version,changelog,requireChanges:true}).diagnostics;
const withRelease=heading=>`## [Unreleased]\n\n### Added\n- new\n\n${heading}\n- old\n`;

test('Unreleased heading forms',()=>{
  for(const heading of ['## Unreleased','## [Unreleased]','## [Unreleased](https://example.com/compare/v1...HEAD)','## [Unreleased][next]','## Unreleased ##'])
    assert.deepEqual(check('1.0.0',`# Changelog\n\n${heading}\n\n### Added\n- new\n`),[],heading);
});
test('headings that are not Unreleased',()=>{
  for(const heading of ['# [Unreleased]','### [Unreleased]','##[Unreleased]','## [Unreleased','## Unreleased notes','## Unreleased##','## ##'])
    assert.ok(check('1.0.0',`${heading}\n- new\n`).includes('MISSING_UNRELEASED'),heading);
});
test('entries of the previous release do not satisfy the change gate',()=>
  assert.deepEqual(check('1.1.0','## [Unreleased]\n\n## [1.0.0] - 2026-01-31\n- old\n'),['MISSING_CHANGE_ENTRY']));
test('version already in the changelog',()=>{
  for(const heading of ['## 1.0.0','## v1.0.0','## 1.0.0 - 2026-01-31','## [1.0.0] - 2026-01-31','## [v1.0.0](https://example.com) (2026-01-31)','## [1.0.0] - 2026-01-31 [YANKED]','## 1.0.0+build.7'])
    assert.deepEqual(check('1.0.0',withRelease(heading)),['VERSION_ALREADY_RELEASED'],heading);
  assert.deepEqual(check('1.0.0+build.8',withRelease('## 1.0.0')),['VERSION_ALREADY_RELEASED']);
});
test('versions that are not already released',()=>{
  for(const heading of ['## 1.0.0-rc.1','## 1.0.01','## 11.0.0','## 2.0.0','## Notes on 1.0.0','### 1.0.0','```\n## 1.0.0\n```'])
    assert.deepEqual(check('1.0.0',withRelease(heading)),[],heading);
});
test('an invalid version is reported once',()=>
  assert.deepEqual(check('1.0',withRelease('## 1.0')),['INVALID_VERSION']));
test('long hostile lines are scanned in linear time',()=>{
  const n=500_000, start=performance.now();
  for(const line of ['## '+'#'.repeat(n)+'x','## a'+' '.repeat(n)+'b','## [Unreleased]('+'('.repeat(n),'## ['+'1'.repeat(n)]) check('1.0.0',line);
  assert.ok(performance.now()-start<2000);
});
