import {defineConfig,devices} from '@playwright/test';
const mobile={...devices['iPhone 13'],defaultBrowserType:'chromium',deviceScaleFactor:1};
export default defineConfig({
 testDir:'tests',timeout:42000,workers:2,reporter:[['list'],['json',{outputFile:'test-results/results.json'}]],
 use:{baseURL:process.env.SITE_TEST_URL||'http://127.0.0.1:4321',trace:'retain-on-failure',launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}},
 projects:[
  {name:'desktop',use:{viewport:{width:1440,height:900}}},
  {name:'tablet',use:{viewport:{width:820,height:1024},hasTouch:true}},
  {name:'phone-compact',use:{...mobile,viewport:{width:360,height:640}}},
  {name:'phone-standard',use:{...mobile,viewport:{width:393,height:730}}},
 ],
 webServer:process.env.SITE_TEST_URL?undefined:{command:'npm run preview -- --port 4321 --strictPort',port:4321,reuseExistingServer:true},
});
