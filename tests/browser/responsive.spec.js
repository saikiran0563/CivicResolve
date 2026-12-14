import {test,expect} from '@playwright/test';

// Layout-only fixture: do not use live credentials or modify the running database.
const issue={
  _id:'000000000000000000000001',title:'Water pipe burst near entrance',
  description:'A maintenance issue with a long unbroken identifier '+ 'X'.repeat(110),
  category:'water',priority:4,status:'assigned',duplicateIds:[],
  duplicateCount:0,location:{coordinates:[78.4,17.4]},
  createdAt:'2026-01-01T10:00:00Z',history:[{status:'assigned',note:'Assigned to field team',at:'2026-01-01T10:00:00Z'}]
};
const portals=[
  {role:'citizen',port:5173,heading:'Your community dashboard'},
  {role:'admin',port:4200,heading:'Community overview'},
  {role:'worker',port:5174,heading:'My work orders'}
];
async function assertFits(page){
  const measurements=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    const main=document.querySelector('main');
    return {width,document:document.documentElement.scrollWidth,main:main?.scrollWidth||0,mainWidth:main?.clientWidth||0};
  });
  expect(measurements.document).toBeLessThanOrEqual(measurements.width+1);
  expect(measurements.main).toBeLessThanOrEqual(measurements.mainWidth+1);
}
for(const portal of portals){
  test(portal.role+' layout at phone, tablet and desktop widths',async({page})=>{
    await page.route('**/api/**',async route=>{
      const req=route.request(),path=new URL(req.url()).pathname;
      const headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET, POST, PATCH, OPTIONS','access-control-allow-headers':'content-type, authorization'};
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
      const data=path.endsWith('/auth/login')?{token:'layout-test-only',role:portal.role}:path.endsWith('/workers')?[]:path.endsWith('/notifications')?{items:[],unread:0,readThrough:null}:path.endsWith('/hotspots')?{clusters:[],sample_count:1,link_radius_m:150,minimum_reports:3}:[issue];
      await route.fulfill({status:200,headers,json:data});
    });
    await page.setViewportSize({width:320,height:720});
    await page.goto('http://localhost:'+portal.port);
    await expect(page.getByLabel('Email',{exact:true})).toBeVisible();
    await page.locator('#language').selectOption('te');await expect(page.locator('html')).toHaveAttribute('lang','te');await expect(page.getByLabel('ఇమెయిల్',{exact:true})).toBeVisible();
    await page.locator('#language').selectOption('hi');await expect(page.locator('html')).toHaveAttribute('lang','hi');await expect(page.getByLabel('ईमेल',{exact:true})).toBeVisible();
    await page.locator('#language').selectOption('en');
    await expect(page.getByRole('button',{name:'Sign in',exact:true})).toHaveCSS('min-height','48px');
    for(const width of [320,390,768,1024,1440]){
      await page.setViewportSize({width,height:900});
      await assertFits(page);
    }
    await page.getByLabel('Email',{exact:true}).fill('layout@example.test');
    await page.locator('input[type=password]').fill('SyntheticLayoutPassword');
    await page.getByRole('button',{name:'Sign in',exact:true}).click();
    await expect(page.getByRole('heading',{name:portal.heading})).toBeVisible();
    await expect(page.getByRole('heading',{name:issue.title})).toBeVisible();
    for(const width of [320,390,768,1024,1440]){
      await page.setViewportSize({width,height:900});
      await assertFits(page);
      {
        const refresh=page.getByRole('button',{name:'Refresh',exact:true});
        const signout=page.getByRole('button',{name:'Sign out',exact:true});
        const start=portal.role==='worker'?page.getByRole('button',{name:'Start work',exact:true}):null;
        await expect(refresh).toBeEnabled();await expect(signout).toBeEnabled();if(start)await expect(start).toBeEnabled();
        for(const button of [refresh,signout,...(start?[start]:[])]){await expect(button).toBeVisible();await expect(button).toHaveCSS('min-height','48px');const bounds=await button.boundingBox();expect(bounds.height).toBeGreaterThanOrEqual(48);expect(bounds.x).toBeGreaterThanOrEqual(0);expect(bounds.x+bounds.width).toBeLessThanOrEqual(width+1);}
        const a=await refresh.boundingBox(),b=await signout.boundingBox();expect(Math.abs(a.height-b.height)).toBeLessThanOrEqual(1);
      }
    }
    if(portal.role==='worker'){await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(page.getByRole('heading',{name:issue.title})).toBeVisible();await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByRole('heading',{name:'Worker sign in'})).toBeVisible();}
  });
}
