import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allowedOrigins,issueSort} from './security.js';
test('additional origins are explicit HTTPS origins',()=>{
 assert.ok(allowedOrigins().includes('http://localhost:5174'));
 assert.ok(allowedOrigins('https://localhost,https://portal.example.test').includes('https://localhost'));
 for(const x of ['*','http://example.test','https://example.test/path','https://user:pass@example.test'])assert.throws(()=>allowedOrigins(x));
});
test('issue sort is deterministic',()=>assert.deepEqual(issueSort(),{createdAt:-1,_id:-1}));
