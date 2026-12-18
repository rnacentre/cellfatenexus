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
test('overview and spatial scene link to the same integrated viewer',async({page})=>{
  await english(page);
  await expect(page.getByRole('link',{name:'Open visualization platform'})).toHaveAttribute('href','#/visualization');
  await page.getByRole('button',{name:'Spatial',exact:true}).first().click();
  await page.getByRole('link',{name:'Explore scene'}).click();
  await page.getByRole('link',{name:'Open bundled visualization'}).click();
  await expect(page).toHaveURL(/#\/visualization\?sample=dual$/);
});

test('Pages build renders bundled data, editor and gallery from the same origin',async({page,baseURL})=>{
  test.setTimeout(90000);
  const site = new URL(baseURL!);
  const dataPath = site.pathname + 'visualization/data/';
  await page.route('**/*', route => new URL(route.request().url()).origin === site.origin ? route.continue() : route.abort());
  const manifestResponse = await page.request.get(new URL(dataPath + 'manifest.json',site).href);
  expect(manifestResponse.ok()).toBe(true);
  const files = new Set((await manifestResponse.json() as {file:string}[]).map(item => dataPath + item.file));
  const failed: string[] = [];
  page.on('response', response => {
    if(response.status()>=400 && files.has(new URL(response.url()).pathname)) failed.push(response.url());
  });
  await page.addInitScript(() => localStorage.setItem('nexus-language','en'));
  await page.goto('./#/visualization');
  const frame = page.frameLocator('.visualization-frame');
  const stage = page.locator('.visualization-frame');
  const realData = page.getByRole('button',{name:'Real data'});
  const realDataUrl = new URL('visualization/#?dataset=codeluppi-2018&expand=true',site).href;
  await expect(page.getByRole('navigation',{name:'Viewer mode'}).getByRole('button'))
    .toHaveText(['Examples','Real data','Bundled data','Config editor'],{timeout:15000});
  await expect(realData).toHaveAttribute('aria-pressed','true');
  await expect(stage).toHaveAttribute('src',realDataUrl);
  await expect(frame.getByRole('button',{name:'Collapse',exact:true})).toBeVisible({timeout:25000});
  await page.getByRole('button',{name:'Bundled data'}).click();
  await expect(frame.getByText(/3 cells × 2 genes/).first()).toBeVisible({timeout:25000});
  await expect(frame.getByText(/4 cells × 2 genes/).first()).toBeVisible();
  const src = await stage.getAttribute('src');
  expect(src).toContain(site.pathname+'visualization/');
  expect(src).not.toContain(':18765');
  await page.getByRole('button',{name:'Toggle theme'}).click();
  await expect(frame.locator('html')).toHaveAttribute('data-nexus-theme','light');
  await expect(frame.locator('.navbar')).toBeHidden();
  await page.getByRole('combobox',{name:'Bundled dataset'}).selectOption('ann');
  await expect(frame.getByText(/3 cells × 15 genes/).first()).toBeVisible({timeout:18000});
  await page.getByRole('combobox',{name:'Bundled dataset'}).selectOption('dual');
  await page.getByRole('button',{name:'Config editor'}).click();
  await expect(frame.locator('.monaco-editor').first()).toBeVisible({timeout:12000});
  await expect(frame.getByRole('button',{name:'Load visualization'})).toBeEnabled();
  await frame.getByRole('button',{name:'Load visualization'}).click();
  await expect(frame.getByText(/4 cells × 2 genes/).first()).toBeVisible({timeout:18000});
  await page.getByRole('button',{name:'Examples',exact:true}).click();
  await expect(frame.getByRole('heading',{name:'Example datasets'})).toBeVisible({timeout:12000});
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await realData.click();
  await expect(page).toHaveURL(/#\/visualization$/);
  await expect(stage).toHaveAttribute('src',realDataUrl);
  await expect(frame.getByRole('button',{name:'Collapse',exact:true})).toBeVisible({timeout:25000});
  const zarr = await page.request.get(new URL(dataPath + 'A-matrix.zarr/.zarray',site).href);
  expect(zarr.ok()).toBe(true);
  expect((await zarr.json()).shape).toEqual([3,2]);
  const tiff = await page.request.get(new URL(dataPath+'test.ome.tiff',site).href,{headers:{Range:'bytes=0-63'}});
  expect(tiff.status()).toBe(206);
  expect(await tiff.body()).toHaveLength(64);
  expect(failed).toEqual([]);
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
test('software deposits list the eight BioCode records and work on mobile',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./');
  await page.getByRole('link',{name:'查看软件汇交',exact:true}).click();
  await expect(page).toHaveURL(/#\/software-deposits$/);
  await expect(page.getByRole('heading',{name:'软件汇交'})).toBeVisible();
  await expect(page.getByRole('link',{name:/仿真可视化平台.*BT008178/})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.reload();
  await page.getByRole('button',{name:'Switch to English'}).click();
  await expect(page.getByRole('heading',{name:'Software Deposits'})).toBeVisible();
  const list = page.getByRole('list',{name:'BioCode software records'});
  await expect(list.getByRole('link')).toHaveCount(8);
  for(const [name,accession,id] of [
    ['SCCAF-D','BT008168','BT008168'],
    ['scTFBridge','BT008205','8205'],
    ['CAPTAIN','BT008174','BT008174'],
    ['SuperSCC','BT008208','BT008208'],
    ['Polyomino','BT008181','BT008181'],
    ['SpaGDA','BT008171','BT008171'],
    ['VSP','BT008178','8178'],
    ['scPhase','BT008207','BT008207'],
  ]) {
    const link = list.getByRole('link',{name:`${name} ${accession}`,exact:true});
    await expect(link).toHaveAttribute('href',`https://ngdc.cncb.ac.cn/biocode/tool/${id}`);
  }
  await page.goto('./#/software');
  await page.getByRole('link',{name:'View BioCode software records'}).click();
  await expect(page.getByRole('heading',{name:'Software Deposits'})).toBeVisible();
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
