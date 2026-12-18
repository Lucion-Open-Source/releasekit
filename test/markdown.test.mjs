import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkRelease} from '../dist/check.js';
test('fenced heading ignored',()=>assert.equal(checkRelease({version:'1.0.0',changelog:'```md\n## Unreleased\n```'}).ok,false));
test('fenced bullet ignored',()=>assert.equal(checkRelease({version:'1.0.0',changelog:'## Unreleased\n~~~\n- example\n~~~',requireChanges:true}).ok,false));
test('real bullet after fence',()=>assert.equal(checkRelease({version:'1.0.0',changelog:'## Unreleased\n```\n## example\n```\n- real',requireChanges:true}).ok,true));
