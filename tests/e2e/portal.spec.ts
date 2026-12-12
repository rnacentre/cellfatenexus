import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';

async function english(page:Page) {
  await page.goto('./');
  await page.getByRole('button',{name:'Switch to English'}).click();
}
test('CAPTAIN links to paired data, publication and public code',async({page})=>{
  await english(page);
  await page.getByRole('link',{name:'CAPTAIN',exact:true}).click();
  await page.getByRole('link',{name:/dataset.*scT&P-4M/}).click();
  await expect(page.getByText('4,260,545')).toBeVisible();
  await page.getByRole('link',{name:/publication.*CAPTAIN/}).click();
  await expect(page.getByRole('link',{name:'Open DOI'})).toHaveAttribute('href','https://doi.org/10.1038/s41467-026-72882-y');
  await page.getByRole('link',{name:/repository.*CAPTAIN/}).click();
  await expect(page.getByRole('link',{name:'GitHub'})).toHaveAttribute('href','https://github.com/iamjiboya/CAPTAIN');
});
test('spatial site status and offline fallback',async({page})=>{
  await english(page);
  await expect(page.getByRole('link',{name:'Open visualization platform'})).toHaveAttribute('href','https://visual-simulation-platform.app.bio-it.tech/');
  await page.getByRole('button',{name:'Spatial',exact:true}).first().click();
  await page.getByRole('link',{name:'Explore scene'}).click();
  await expect(page.getByText('HTTP 502',{exact:false})).toBeVisible();
  await expect(page.getByRole('link',{name:'Open external site'})).toHaveAttribute('href','https://visual-simulation-platform.app.bio-it.tech/');
  await page.getByRole('link',{name:'Open local fallback preview'}).click();
  await expect(page.getByRole('img',{name:/Conceptual cell fate landscape/})).toBeVisible();
});
test('deposit summary, keyboard search and theme',async({page})=>{
  await english(page);
  await page.getByRole('link',{name:/Data submission.*Reported complete/}).click();
  await expect(page.getByText('Completion reported by the owner')).toBeVisible();
  await expect(page.getByRole('button',{name:'Print public summary'})).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox',{name:'Search registry'}).fill('10.1093/bib/bbae576');
  await page.getByRole('dialog').getByRole('link',{name:'SpaGDA'}).click();
  await expect(page.getByRole('heading',{name:'SpaGDA',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Toggle theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
test('navigation, filtering and synthetic controls',async({page})=>{
  await english(page);
  await page.getByRole('navigation').getByRole('link',{name:'Data Atlas'}).click();
  await page.getByRole('button',{name:'List view'}).click();
  await page.getByRole('combobox',{name:'Species'}).selectOption('Mus musculus');
  await expect(page.getByRole('link',{name:/mdCLA hematopoietic/})).toBeVisible();
  await expect(page.getByRole('link',{name:/SuperSCC atlas collection/})).toHaveCount(0);
  await page.goto('./#/studio/scene.population');
  await expect(page.locator('.chart canvas').first()).toBeVisible();
  await page.getByRole('slider').focus();
  await page.keyboard.press('End');
  await expect(page.getByText('Component A 100% · Component B 0%')).toBeVisible();
  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(page.getByText('Component A 45% · Component B 55%')).toBeVisible();
  await page.goto('./#/studio/scene.regulation');
  await expect(page.locator('.cytoscape canvas').first()).toBeVisible();
  await page.getByRole('button',{name:'TG',exact:true}).click();
  await expect(page.getByText('TG · target gene')).toBeVisible();
});
test('responsive screenshots and all catalogs',async({page})=>{
  const output=process.env.NEXUS_SCREENSHOTS;
  if(output) mkdirSync(output,{recursive:true});
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  for (const [w,h] of [[1920,1080],[1440,900],[1280,720],[390,844]]) {
    await page.setViewportSize({width:w,height:h}); await page.goto('./');
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
    if(output) await page.screenshot({path:output+'/home-'+w+'.png',fullPage:w===390});
  }
  await page.getByRole('button',{name:'切换导航'}).click();
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.setViewportSize({width:1440,height:900});
  await page.getByRole('button',{name:'Switch to English'}).click();
  await page.getByRole('button',{name:'Toggle theme'}).click();
  if(output) await page.screenshot({path:output+'/home-en-light.png'});
  for(const route of ['atlas','engines','studio','software','publications','deliverables']) {
    await page.goto('./#/'+route);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.resource-card').first()).toBeVisible();
    if(output) await page.screenshot({path:output+'/'+route+'.png',fullPage:true});
  }
  expect(errors).toEqual([]);
});
