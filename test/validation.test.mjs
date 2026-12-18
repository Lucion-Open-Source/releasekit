import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isSemVer,validateRelease} from '../dist/validation.js';
test('valid versions',()=>{for(const v of ['0.0.0','1.2.3-alpha.1+build','2.0.0']) assert.equal(isSemVer(v),true)});
test('invalid versions',()=>{for(const v of ['01.2.3','1.2','1.2.3-01','1.2.3\n','v1.2.3']) assert.equal(isSemVer(v),false)});
test('release diagnostics',()=>{assert.deepEqual(validateRelease('1.0.0','## Unreleased\n- change'),{ok:true,diagnostics:[]});assert.deepEqual(validateRelease('bad',''),{ok:false,diagnostics:['INVALID_VERSION','MISSING_UNRELEASED']})});
