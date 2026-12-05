import { test, expect } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const routeIds=['Entry','Introduction','Location','Around','Residences','ResidenceOptions','BusinessSpaces','BusinessSpacesOptions','Roots','Amenities','AmenitiesOptions','Horizontal','Installment'];
const jump=(node,phase=0)=>node.evaluate((el,q)=>{
  scrollTo(0,el.getBoundingClientRect().top+scrollY+(el.offsetHeight-innerHeight)*q);
},phase);
test('home section inventory, menu and final payment terms',async ({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/en',{waitUntil:'domcontentloaded'});
  expect(await page.locator('.home section[id]').evaluateAll(nodes=>nodes.map(node=>node.id))).toEqual(routeIds);
  await expect(page.getByRole('heading',{name:'Urban Forms',exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
  const trigger=page.getByRole('button',{name:'Open navigation menu'});
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('dialog nav a')).toHaveCount(10);
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded','false');
  await page.locator('#Installment').scrollIntoViewIfNeeded();
  await expect(page.getByText('Technical acceptance')).toBeVisible();
  expect(errors).toEqual([]);
});
test('intro pin visits three phases and releases',async ({page},info)=>{
  await page.goto('/en',{waitUntil:'domcontentloaded'});
  const intro=page.locator('#Introduction');
  const [height,vh]=await intro.evaluate(el=>[el.offsetHeight,innerHeight]);
  expect(Math.abs(height/vh-(info.project.name.startsWith('phone')?6:9))).toBeLessThan(.03);
  for(const [index,phase] of [0.17,0.48,0.90].entries()){
    await jump(intro,phase);
    await expect(intro.locator('[data-step="'+index+'"]')).toHaveCSS('opacity','1');
    await expect.poll(()=>intro.locator('.pinned').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
    await page.screenshot({path:info.outputPath('intro-'+index+'.jpg'),type:'jpeg',quality:72,timeout:12000});
  }
  await jump(page.locator('#Location'));
  await expect.poll(()=>intro.locator('.pinned').evaluate(el=>el.getBoundingClientRect().bottom)).toBeLessThan(2);
});
test('place and options controls change content and imagery',async ({page},info)=>{
  await page.goto('/en',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'West 65',exact:true}).last().click();
  await expect(page.locator('.place-details h3')).toHaveText('West 65');
  for(const [group,label] of [['residence','Two bedrooms'],['commercial','Wing B'],['amenity','Garage']]){
    const panel=page.locator(`[data-option-group="${group}"]`);
    if(info.project.name==='desktop'){
      await panel.getByRole('tab',{name:label,exact:true}).click();
    }else{
      await panel.locator('summary').click();
      await panel.getByRole('button',{name:label,exact:true}).click();
    }
    await expect(panel.locator('.option-label')).toHaveText(label);
    await expect(panel.locator('figure')).toHaveAttribute('aria-label',label);
  }
});
test('moving 3D footage changes pixels without scrolling',async ({page},info)=>{
  test.skip(info.project.name!=='desktop','Motion measured once at desktop size.');
  await page.goto('/en',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.hero [data-scene-ready=true]')).toBeVisible({timeout:15000});
  const clip={x:710,y:150,width:480,height:400};
  const first=PNG.sync.read(await page.screenshot({clip}));
  await page.waitForTimeout(1100);
  const second=PNG.sync.read(await page.screenshot({clip}));
  const movement=pixelmatch(first.data,second.data,null,first.width,first.height,{threshold:.12});
  expect(movement).toBeGreaterThan(first.width*first.height*.007);
  await info.attach('pixel-difference',{body:JSON.stringify({movement,total:first.width*first.height}),contentType:'application/json'});
});
test('reduced motion keeps all intro links reachable',async ({page},info)=>{
  test.skip(info.project.name!=='desktop','Single reduced-motion case.');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/en',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#Introduction [data-step]:not([inert])')).toHaveCount(3);
  await expect(page.locator('#Introduction .pinned')).toHaveCSS('position','relative');
});
