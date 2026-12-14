import {test} from 'node:test';
import assert from 'node:assert/strict';
import {issueRooms,notificationFilter,notificationPipeline,emitIssueChanged} from './realtime.js';
test('only administrator, owner and assigned worker receive invalidation',()=>{
 assert.deepEqual(issueRooms({owner:'a'}),['role:admin','user:a']);
 assert.deepEqual(issueRooms({owner:'a',worker:'b'}),['role:admin','user:a','user:b']);
 let sent;emitIssueChanged({to:rooms=>({emit:(name,...args)=>sent={rooms,name,args}})},{owner:'a',worker:'b'});
 assert.deepEqual(sent,{rooms:['role:admin','user:a','user:b'],name:'issues:changed',args:[]});
});
test('notification history respects role and excludes reports before assignment for workers',()=>{
 assert.deepEqual(notificationFilter({_id:'c',role:'citizen'}),{owner:'c'});
 assert.deepEqual(notificationFilter({_id:'w',role:'worker'}),{worker:'w'});
 assert.deepEqual(notificationFilter({_id:'a',role:'admin'}),{});
 assert.deepEqual(notificationPipeline({_id:'w',role:'worker'})[2],{$match:{'history.status':{$ne:'reported'}}});
});
