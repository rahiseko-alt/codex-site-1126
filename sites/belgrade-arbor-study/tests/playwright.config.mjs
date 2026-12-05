import { defineConfig,devices } from '@playwright/test';
const phone=devices['iPhone 13'];
export default defineConfig({
  testDir:'.',timeout:45000,workers:1,
  reporter:[['list'],['json',{outputFile:'test-results/results.json'}]],
  use:{
    baseURL:process.env.SITE_TEST_URL||'http://127.0.0.1:4317',trace:'retain-on-failure',
    launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{},
  },
  projects:[
    {name:'desktop',use:{viewport:{width:1440,height:900}}},
    {name:'tablet',use:{hasTouch:true,viewport:{width:820,height:1024}}},
    {name:'phone-compact',use:{...phone,viewport:{width:375,height:667},deviceScaleFactor:1,defaultBrowserType:'chromium'}},
    {name:'phone-standard',use:{...phone,viewport:{width:393,height:730},deviceScaleFactor:1,defaultBrowserType:'chromium'}},
  ],
  webServer:process.env.SITE_TEST_URL?undefined:{command:'npm run preview -- --port 4317',port:4317,reuseExistingServer:true},
});
