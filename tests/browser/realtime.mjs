import assert from 'node:assert/strict';
import {io} from 'socket.io-client';
const origin=process.env.API_URL?.replace(/\/api\/?$/,'')||'http://localhost:3000';
const base=origin+'/api';
async function request(path,method='GET',body,token,expected=200){
 const r=await fetch(base+path,{method,headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const d=await r.json();assert.equal(r.status,expected,JSON.stringify(d));return d;
}
const sockets=[];
function make(token){const socket=io(origin,{auth:{token},autoConnect:false,reconnection:false,timeout:5000});sockets.push(socket);return socket;}
function event(socket,name,ms=8000){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{socket.off(name,receive);reject(Error('Timed out: '+name));},ms);function receive(...args){clearTimeout(timer);resolve(args);}socket.once(name,receive);});}
async function connect(token){const s=make(token);const ready=event(s,'connect');s.connect();await ready;return s;}
try{
 const stamp=Date.now(),password='RealtimeSyntheticPassword123!';
 const citizen=await request('/auth/register','POST',{email:'live'+stamp+'@example.test',password},null,201);
 const outsider=await request('/auth/register','POST',{email:'outside'+stamp+'@example.test',password},null,201);
 const admin=await request('/auth/login','POST',{email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD});
 const worker=await request('/auth/login','POST',{email:process.env.WORKER_EMAIL,password:process.env.WORKER_PASSWORD});
 const invalid=make('invalid-token');const rejected=event(invalid,'connect_error');invalid.connect();await rejected;
 const [cs,os,as,ws]=await Promise.all([citizen,outsider,admin,worker].map(x=>connect(x.token)));
 let leaks=0;os.on('issues:changed',()=>leaks++);
 let beforeAssignment=0;ws.on('issues:changed',()=>beforeAssignment++);
 const report={title:'Water pipe burst',description:'Synthetic live test '+stamp,latitude:17.4,longitude:78.4};
 const created=Promise.all([event(cs,'issues:changed'),event(as,'issues:changed')]);
 const result=await request('/issues','POST',report,citizen.token,201);await created;
 assert.equal(beforeAssignment,0);
 const workers=await request('/workers','GET',null,admin.token);
 const target=workers.find(x=>x.email===process.env.WORKER_EMAIL.toLowerCase());assert.ok(target);
 const assigned=Promise.all([event(cs,'issues:changed'),event(as,'issues:changed'),event(ws,'issues:changed')]);
 await request('/issues/'+result.id+'/assign','PATCH',{workerId:target._id},admin.token);await assigned;
 const notice=await request('/notifications','GET',null,citizen.token);
 assert.ok(notice.items.some(x=>x.issueId===result.id&&x.status==='assigned'&&!x.read));
 assert.equal((await request('/notifications','GET',null,outsider.token)).items.length,0);
 assert.ok((await request('/notifications','GET',null,worker.token)).items.some(x=>x.issueId===result.id&&x.status==='assigned'));
 const marked=event(cs,'notifications:changed');
 await request('/notifications/read','PATCH',{through:notice.readThrough},citizen.token);await marked;
 assert.equal((await request('/notifications','GET',null,citizen.token)).unread,0);
 const progressed=Promise.all([event(cs,'issues:changed'),event(as,'issues:changed'),event(ws,'issues:changed')]);
 await request('/issues/'+result.id+'/status','PATCH',{status:'in_progress',note:'Synthetic progress'},worker.token);await progressed;
 assert.ok((await request('/notifications','GET',null,citizen.token)).items.some(x=>x.issueId===result.id&&x.status==='in_progress'&&!x.read));
 const resolved=Promise.all([event(cs,'issues:changed'),event(as,'issues:changed'),event(ws,'issues:changed')]);
 await request('/issues/'+result.id+'/status','PATCH',{status:'resolved',note:'Synthetic resolution'},worker.token);await resolved;
 await new Promise(r=>setTimeout(r,400));assert.equal(leaks,0);
 console.log('Realtime smoke test passed: authenticated sockets, scoped events, history, unread counts and resolution');
}finally{for(const socket of sockets)socket.disconnect();}
