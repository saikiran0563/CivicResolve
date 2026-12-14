import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allowedTransition,reportInput} from './domain.js';
test('status transitions cannot skip steps',()=>{assert.equal(allowedTransition('assigned','resolved'),false);assert.equal(allowedTransition('assigned','in_progress'),true);assert.equal(allowedTransition('in_progress','resolved'),true);});
test('valid coordinates and text are required',()=>{const report={title:'Water leak',description:'A pipe is leaking near gate',latitude:17.4,longitude:78.4};assert.equal(reportInput.safeParse(report).success,true);assert.equal(reportInput.safeParse({...report,latitude:100}).success,false);assert.equal(reportInput.safeParse({...report,photo:'data:image/svg+xml;base64,AAAA'}).success,false);});
