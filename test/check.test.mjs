import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkRelease} from '../dist/check.js';
test('optional change gate',()=>assert.equal(checkRelease({version:'1.0.0',changelog:'## Unreleased'}).ok,true));
test('required change gate',()=>assert.deepEqual(checkRelease({version:'1.0.0',changelog:'## Unreleased\n## 0.1.0\n- old',requireChanges:true}).diagnostics,['MISSING_CHANGE_ENTRY']));
test('new change entry',()=>assert.equal(checkRelease({version:'1.0.0',changelog:'## Unreleased\n- new',requireChanges:true}).ok,true));
