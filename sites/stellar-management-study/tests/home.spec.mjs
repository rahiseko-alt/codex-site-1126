import {test,expect} from '@playwright/test';
import pixelmatch from 'pixelmatch';
import {PNG} from 'pngjs';

const sectionIds=['hero','statement','neighborhoods','facts','featured','about','capabilities','press','closing'];
const scrollToPhase=(node,phase)=>node.evaluate((section,p)=>{
 const height=section.firstElementChild.offsetHeight;
 const top=section.getBoundingClientRect().top+scrollY;
 scrollTo(0,Math.round(top+(section.offsetHeight-height)*p));
},phase);
test('home, navigation and rent drawer',async ({page},info)=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toBeVisible();
 expect(await page.locator('.home section[id]').evaluateAll(nodes=>nodes.map(node=>node.id))).toEqual(sectionIds);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
 if(info.project.name.startsWith('phone')){
   const mobile=page.locator('.mobile-menu');
   await page.getByRole('button',{name:'Menu',exact:true}).click();
   await expect(mobile).toBeVisible();
   await mobile.locator('summary').filter({hasText:'Capabilities'}).click();
   await expect(mobile.getByRole('link',{name:'Asset management'})).toBeVisible();
   await mobile.getByRole('button',{name:'Portal',exact:true}).click();
 }else{
   const company=page.locator('button[data-nav="0"]');
   await company.hover();
   await expect(company).toHaveAttribute('aria-expanded','true');
   await expect(page.locator('#nav-section-0').getByRole('link',{name:'About',exact:true})).toBeVisible();
   await page.locator('.desktop-nav').getByRole('button',{name:'Portal',exact:true}).click();
 }
 const portal=page.locator('#portal-selection');
 await expect(portal.getByRole('link',{name:'Resident portal'})).toBeVisible();
 await expect(portal.getByRole('link',{name:'Broker login'})).toHaveAttribute('href',/brokers\/login/);
 await page.keyboard.press('Escape');
 await expect(page.locator('.mobile-menu')).toBeHidden();
 await expect(portal).toBeHidden();
 await page.locator('.hero [data-open-rent]').click();
 const drawer=page.locator('#rental-filter');
 await expect(drawer).toBeVisible();
 await drawer.getByLabel('Location').selectOption('Queens');
 await drawer.getByRole('button',{name:'Search rentals'}).click();
 await expect(page).toHaveURL(/new-york-city-apartment-listings.*location=Queens/i);
 await expect(page.locator('#app')).not.toContainText('Page unavailable');
 expect(errors).toEqual([]);
});
test('3 property phases pin the panel, wipe both photos and update the drawer',async ({page},info)=>{
 await page.goto('/');
 const feature=page.locator('#featured');
 const frame=feature.locator('.featured-frame');
 for(const [i,phase] of [.04,.51,.94].entries()){
   await scrollToPhase(feature,phase);
   await expect(feature.locator('[data-feature-counter]')).toHaveText(String(i+1).padStart(2,'0'));
   const pinned=await frame.evaluate(node=>Math.abs(node.getBoundingClientRect().top));
   expect(pinned).toBeLessThan(2);
   if(i>0) {
     const masks=await feature.locator('.feature-layer').evaluateAll(nodes=>nodes.map(node=>node.style.clipPath));
     expect(masks[1]).toEqual(masks[4]);
     expect(masks[2]).toEqual(masks[5]);
     expect(masks[i]).not.toMatch(/^inset\(100%/);
   }
   await page.screenshot({path:info.outputPath('feature-'+i+'.jpg'),type:'jpeg',quality:72});
 }
 await feature.getByRole('button',{name:'View property details'}).click();
 const drawer=page.locator('#property-drawer');
 await expect(drawer.getByRole('heading',{name:'IP Collection'})).toBeVisible();
 await expect(drawer.getByText('40 Harrison Street')).toBeVisible();
 await expect(drawer.getByText('1,332')).toBeVisible();
 await drawer.getByRole('button',{name:'Close'}).click();
 await page.locator('#about').evaluate(node=>scrollTo(0,node.getBoundingClientRect().top+scrollY+100));
 await expect.poll(()=>frame.evaluate(node=>node.getBoundingClientRect().top)).toBeLessThan(-20);
});
test('neighbourhood and capability controls respond',async ({page},info)=>{
 await page.goto('/');
 const brooklyn=page.locator('#neighborhoods').getByRole('link',{name:'Brooklyn',exact:false});
 if(info.project.name.startsWith('phone')){
   await brooklyn.click();
   await expect(page).toHaveURL(/Brooklyn-rental-apartment-listings/i);
   await page.goBack();
 }else{
   await brooklyn.hover();
   const image=page.locator('.neighborhood-images .active');
   await expect(image).toHaveAttribute('alt','Illustrative image for Brooklyn');
 }
 await page.getByRole('button',{name:'Next capability'}).click();
 await expect.poll(()=>page.locator('.cap-rail').evaluate(node=>node.scrollLeft)).toBeGreaterThan(20);
});
test('hero plays 12 seconds of video with measurable frame motion',async ({page},info)=>{
 test.skip(info.project.name!=='desktop','Media frame sampling is shared.');
 await page.goto('/');
 const video=page.locator('.hero video');
 await expect.poll(()=>video.evaluate(node=>node.currentTime)).toBeGreaterThan(.2);
 const length=await video.evaluate(node=>node.duration);
 expect(length).toBeGreaterThan(11.5);
 expect(length).toBeLessThan(12.4);
 const clip={x:600,y:210,width:550,height:400};
 const first=PNG.sync.read(await page.screenshot({clip}));
 await page.waitForTimeout(1050);
 const second=PNG.sync.read(await page.screenshot({clip}));
 const changed=pixelmatch(first.data,second.data,null,first.width,first.height,{threshold:.12});
 expect(changed).toBeGreaterThan(200);
 await info.attach('pixel difference',{body:JSON.stringify({changed,total:first.width*first.height}),contentType:'application/json'});
});
