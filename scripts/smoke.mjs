// Run against a fresh local Compose instance with synthetic credentials.
import assert from 'node:assert/strict';
const base=process.env.API_URL||'http://localhost:3000/api';
async function request(path,method='GET',body,token,expected=200){
 const r=await fetch(base+path,{method,headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 assert.equal(r.headers.get('cache-control'),'no-store');
 const data=await r.json();assert.equal(r.status,expected,JSON.stringify(data));return data;
}
const suffix=Date.now();
const password='SmokeTestPassword123!';
const citizen=await request('/auth/register','POST',{email:'citizen'+suffix+'@example.test',password},null,201);
const outsider=await request('/auth/register','POST',{email:'outsider'+suffix+'@example.test',password},null,201);
const admin=await request('/auth/login','POST',{email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD});
const worker=await request('/auth/login','POST',{email:process.env.WORKER_EMAIL,password:process.env.WORKER_PASSWORD});
assert.equal(admin.role,'admin');assert.equal(worker.role,'worker');
await request('/hotspots','GET',null,citizen.token,403);
await request('/hotspots','GET',null,worker.token,403);
const hotspots=await request('/hotspots','GET',null,admin.token);assert.ok(Array.isArray(hotspots.clusters));assert.equal(hotspots.link_radius_m,150);
const report={title:'Water pipe burst',description:'Water leaking near gate',latitude:17.4,longitude:78.4};
const first=await request('/issues','POST',report,citizen.token,201);
const second=await request('/issues','POST',report,citizen.token,201);
assert.equal(first.category,'water');assert.ok(second.duplicateCount>=1);
assert.ok(['ml','rules'].includes(first.classificationSource));assert.equal(typeof first.modelVersion,'string');assert.ok(typeof first.modelScore==='number'&&first.modelScore>=0&&first.modelScore<=1);
assert.equal((await request('/issues','GET',null,outsider.token)).length,0);
const workers=await request('/workers','GET',null,admin.token);
const assigned=workers.find(w=>w.email===process.env.WORKER_EMAIL.toLowerCase());
assert.ok(assigned);
await request('/issues/'+first.id+'/assign','PATCH',{workerId:assigned._id},citizen.token,403);
await request('/issues/'+first.id+'/assign','PATCH',{workerId:assigned._id},admin.token);
assert.ok((await request('/issues','GET',null,worker.token)).some(i=>i._id===first.id));
await request('/issues/'+first.id+'/status','PATCH',{status:'resolved',note:'Cannot skip'},worker.token,409);
await request('/issues/'+first.id+'/status','PATCH',{status:'in_progress',note:'Started repairs'},worker.token);
await request('/issues/'+first.id+'/status','PATCH',{status:'resolved',note:'Pipe repaired'},worker.token);
const resolved=(await request('/issues','GET',null,citizen.token)).find(i=>i._id===first.id);
assert.equal(resolved.classificationSource,first.classificationSource);assert.equal(resolved.modelVersion,first.modelVersion);
assert.equal(resolved.status,'resolved');assert.equal(resolved.history.length,4);
console.log('Smoke test passed: registration, classification, duplicate detection, access controls, assignment and resolution');
