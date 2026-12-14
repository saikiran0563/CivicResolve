import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'.',testMatch:'responsive.spec.js',timeout:30000,
  fullyParallel:true,workers:2,
  use:{headless:true,trace:'retain-on-failure'},
  projects:[{name:'Chromium',use:{browserName:'chromium'}},{name:'Firefox',use:{browserName:'firefox'}},{name:'WebKit',use:{browserName:'webkit'}}],
  reporter:'list'
});
