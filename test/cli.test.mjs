import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runCli} from '../dist/cli.js';
test('help',()=>assert.equal(runCli(['--help'],()=>{throw Error()}).exitCode,0));
test('invalid arguments',()=>assert.equal(runCli([],()=>{throw Error()}).exitCode,2));
test('valid input',()=>assert.equal(runCli(['check','1.0.0','CHANGELOG.md'],()=>'## Unreleased').exitCode,0));
test('invalid input',()=>assert.equal(runCli(['check','bad','CHANGELOG.md'],()=>'').exitCode,1));
test('read failure',()=>assert.equal(runCli(['check','1.0.0','CHANGELOG.md'],()=>{throw Error()}).exitCode,2));
