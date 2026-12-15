import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function openWorkspace(page: Page, base: string, route = '') {
  const origin = new URL(base).origin;
  await page.route('**/*', request => {
    const url = new URL(request.request().url());
    return url.origin === origin ? request.continue() : request.abort();
  });
  await page.addInitScript(() => localStorage.setItem('nexus-language','en'));
  await page.goto('./#/visualization' + route);
  return page.frameLocator('.visualization-frame');
}

test('switch through all bundled expression and microscopy datasets', async ({page,baseURL}) => {
  test.setTimeout(90000);
  const frame = await openWorkspace(page,baseURL!,'?sample=dual');
  const select = page.getByRole('combobox',{name:'Bundled dataset'});
  const counts = {dual:/4 cells × 2 genes/,csv:/^3 cells$/,ann:/3 cells × 15 genes/,mu:/4 cells × 15 genes/};
  for (const [id,total] of Object.entries(counts)) {
    await select.selectOption(id);
    await expect(frame.getByText(total).first()).toBeVisible({timeout:18000});
  }
  for (const [id,path] of [['ome','test.ome.zarr/0/0.0'],['tiff','test.ome.tiff']]) {
    const image = page.waitForResponse(response => response.url().endsWith('/data/' + path) && response.ok(),{timeout:18000});
    await select.selectOption(id);
    await expect(frame.getByText('Colormap:',{exact:true}).first()).toBeVisible({timeout:18000});
    expect((await image).status()).toBe(id === 'tiff' ? 206 : 200);
  }
});

test('shows config errors, imports a JSON file, and opens the current view in a new tab',async ({page,baseURL})=>{
  test.setTimeout(60000);
  const frame = await openWorkspace(page,baseURL!,'?mode=editor');
  // Register fixture routes last so they take precedence over the offline route above.
  await page.route('**/missing-config.json', request=>request.fulfill({status:404,contentType:'text/plain',body:'Missing'}));
  await page.route('**/invalid-config.json', request=>request.fulfill({status:200,contentType:'application/json',body:'not JSON'}));
  const url = frame.getByRole('textbox',{name:'Config URL'});
  const launch = frame.getByRole('button',{name:'Load visualization'});
  await url.fill(new URL('missing-config.json',baseURL).href);
  await launch.click();
  await expect(frame.getByText(/Could not (?:load|fetch) the configuration/)).toBeVisible();
  await url.fill(new URL('invalid-config.json',baseURL).href);
  await launch.click();
  await expect(frame.getByText('The view configuration is not valid JSON.')).toBeVisible();
  const file = frame.getByLabel('Import JSON config');
  await file.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('null')});
  await expect(frame.getByText('The view configuration must be a JSON object.')).toBeVisible();
  const raw = await readFile('vendor/cellfate-vis/sites/docs/static/data/csv.json','utf8');
  await file.setInputFiles({name:'local-cells.json',mimeType:'application/json',buffer:Buffer.from(raw)});
  await expect(frame.getByText('Imported local-cells.json')).toBeVisible();
  await launch.click();
  await expect(frame.getByText('3 cells',{exact:true}).first()).toBeVisible({timeout:18000});
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link',{name:'Open viewer in a new tab'}).click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(/visualization\/#\?url=data/);
  await expect(popup.getByText('3 cells',{exact:true}).first()).toBeVisible({timeout:18000});
  await popup.close();
});

test('runs local editor examples and generates an image configuration',async({page,baseURL})=>{
  test.setTimeout(80000);
  const frame = await openWorkspace(page,baseURL!,'?mode=editor');
  const launch = frame.getByRole('button',{name:'Load visualization'});
  const example = frame.locator('header').getByRole('button',{name:'Try an example'});
  await frame.getByLabel('Syntax').selectOption('JS');
  await example.click();
  await expect(frame.getByRole('button',{name:'Copy code to clipboard'})).toBeVisible();
  await launch.click();
  await expect(frame.getByText('3 cells',{exact:true}).first()).toBeVisible({timeout:18000});
  await frame.getByRole('button',{name:'Edit',exact:true}).click();
  await example.click();
  await launch.click();
  await expect(frame.getByText(/4 cells × 2 genes/).first()).toBeVisible({timeout:18000});
  await frame.getByRole('button',{name:'Edit',exact:true}).click();
  const data = frame.getByRole('textbox',{name:'Data file URLs'});
  await data.fill('not a url');
  await expect(frame.getByText('Enter data URLs starting with http:// or https://.')).toBeVisible();
  await frame.locator('aside').getByRole('button',{name:'Try an example'}).click();
  await frame.getByRole('button',{name:'Image',exact:true}).click();
  await expect(frame.getByText('An automatically generated config.',{exact:false}).first()).toBeVisible({timeout:15000});
  await launch.click();
  await expect(frame.getByText('Colormap:',{exact:true}).first()).toBeVisible({timeout:18000});
});

test('changes gene and plot controls, filters gallery, and expands the workspace',async({page,baseURL})=>{
  test.setTimeout(60000);
  await page.addInitScript(() => {
    HTMLElement.prototype.requestFullscreen = () => Promise.reject(new Error('Fullscreen unavailable'));
  });
  const frame = await openWorkspace(page,baseURL!,'?sample=dual');
  await expect(frame.getByText(/4 cells × 2 genes/).first()).toBeVisible({timeout:18000});
  const geneSearch = frame.getByPlaceholder('Search').first();
  await geneSearch.fill('GENE_A');
  await expect(frame.getByText('GENE_A',{exact:true}).first()).toBeVisible();
  await frame.getByText('GENE_A',{exact:true}).first().click();
  await frame.locator('button[title="Select lasso"]').first().click();
  await frame.locator('button[title="Pointer tool"]').first().click();
  await frame.locator('button[title="click to recenter"]').first().click();
  const fullscreen = page.getByRole('button',{name:'Toggle viewer fullscreen'});
  await fullscreen.click();
  await expect(page.getByRole('region',{name:'Visualization workspace'})).toHaveClass(/visualization-expanded/);
  await fullscreen.click();
  await expect(page.getByRole('region',{name:'Visualization workspace'})).not.toHaveClass(/visualization-expanded/);
  await page.getByRole('button',{name:'Examples',exact:true}).click();
  const gallery = frame.getByRole('link').filter({has:frame.locator('h3')});
  await expect(gallery).toHaveCount(22);
  await frame.getByRole('button',{name:'AnnData',exact:true}).click();
  expect(await gallery.count()).toBeLessThan(22);
  await frame.getByRole('button',{name:'All datasets',exact:true}).click();
  await expect(gallery).toHaveCount(22);
  await gallery.first().click();
  await expect(frame.getByText('Visualization workspace',{exact:true})).toBeVisible();
  await frame.getByRole('button',{name:'Expand',exact:true}).click();
  await expect(frame.getByRole('button',{name:'Collapse',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Examples',exact:true}).click();
  await expect(frame.getByRole('heading',{name:'Example datasets'})).toBeVisible();
});
