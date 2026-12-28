import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';

// Only run against an isolated local Compose stack and disposable test data.
const origin = 'http://localhost:3000';
const base = origin + '/api';
const title = 'Portfolio demo - water pipe leakage';
const citizenEmail = 'portfolio-citizen@example.test';
const citizenPassword = process.env.PORTFOLIO_CITIZEN_PASSWORD;
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
const workerEmail = process.env.WORKER_EMAIL;
const workerPassword = process.env.WORKER_PASSWORD;
for (const [name, value] of Object.entries({citizenPassword,adminEmail,adminPassword,workerEmail,workerPassword})) {
  assert.ok(value, 'Missing isolated test environment variable: ' + name);
}
async function request(path, method='GET', body, token, status=200) {
  const response = await fetch(base + path, {
    method,
    headers: {'Content-Type':'application/json', ...(token ? {Authorization:'Bearer '+token} : {})},
    ...(body ? {body:JSON.stringify(body)} : {})
  });
  assert.equal(response.status,status,method+' '+path+' returned '+response.status);
  return response.json();
}
const login = (email,password) => request('/auth/login','POST',{email,password});
const verifyResolved = async (token) => {
  const report = (await request('/issues','GET',null,token)).find(i => i.title === title);
  assert.ok(report,'Expected portfolio report');
  assert.equal(report.status,'resolved');
  assert.deepEqual(report.history.map(event => event.status),['reported','assigned','in_progress','resolved']);
};
if (process.argv.includes('--verify-persistence')) {
  const citizen = await login(citizenEmail,citizenPassword);
  await verifyResolved(citizen.token);
  console.log('Persisted report and four lifecycle events verified after service restart.');
} else {
  const citizen = await request('/auth/register','POST',{email:citizenEmail,password:citizenPassword},null,201);
  const admin = await login(adminEmail,adminPassword);
  const worker = await login(workerEmail,workerPassword);
  assert.equal(citizen.role,'citizen');
  assert.equal(admin.role,'admin');
  assert.equal(worker.role,'worker');
  const issue = await request('/issues','POST',{
    title,description:'Synthetic portfolio example: water leaking from a pipe near a fictional entrance.',
    latitude:17.4,longitude:78.4
  },citizen.token,201);
  const staff = (await request('/workers','GET',null,admin.token)).find(w=>w.email===workerEmail.toLowerCase());
  assert.ok(staff,'Expected synthetic field worker');
  await request('/issues/'+issue.id+'/assign','PATCH',{workerId:staff._id},citizen.token,403);
  await request('/issues/'+issue.id+'/assign','PATCH',{workerId:staff._id},admin.token);
  assert.ok((await request('/issues','GET',null,worker.token)).some(i=>i._id===issue.id));

  const browser = await chromium.launch({headless:true});
  const pages = {};
  const portals = [
    ['citizen',5173,'Your community dashboard',citizenEmail,citizenPassword],
    ['admin',4200,'Community overview',adminEmail,adminPassword],
    ['worker',5174,'My work orders',workerEmail,workerPassword]
  ];
  await mkdir('artifacts/portfolio',{recursive:true});
  try {
    for (const [role,port,heading,email,password] of portals) {
      const context = await browser.newContext({viewport:{width:1440,height:900}});
      const page = await context.newPage();
      pages[role]=page;
      await page.goto('http://localhost:'+port,{waitUntil:'domcontentloaded'});
      await page.getByLabel('Email',{exact:true}).fill(email);
      await page.locator('input[type=password]').fill(password);
      await page.getByRole('button',{name:'Sign in',exact:true}).click();
      await page.getByRole('heading',{name:heading,exact:true}).waitFor({state:'visible',timeout:30000});
      await page.getByRole('heading',{name:title,exact:true}).waitFor({state:'visible',timeout:30000});
      await page.screenshot({path:'artifacts/portfolio/'+role+'-dashboard.png',fullPage:true,animations:'disabled'});
      await page.setViewportSize({width:390,height:844});
      const sizes=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(sizes.scroll<=sizes.client+1,role+' mobile layout overflows');
      await page.getByRole('button',{name:'Refresh',exact:true}).waitFor({state:'visible'});
      await page.screenshot({path:'artifacts/portfolio/'+role+'-mobile.png',fullPage:true,animations:'disabled'});
      await page.setViewportSize({width:1440,height:900});
    }
    await request('/issues/'+issue.id+'/status','PATCH',{status:'in_progress',note:'Synthetic repair started'},worker.token);
    await request('/issues/'+issue.id+'/status','PATCH',{status:'resolved',note:'Synthetic repair completed'},worker.token);
    await verifyResolved(citizen.token);
    const page=pages.citizen;
    await page.getByRole('button',{name:'Refresh',exact:true}).click();
    await page.getByRole('heading',{name:title,exact:true}).waitFor({state:'visible'});
    console.log('Real browser sign-in, three authenticated portals, mobile layout, screenshots and API lifecycle passed.');
  } finally {
    await browser.close();
  }
}
