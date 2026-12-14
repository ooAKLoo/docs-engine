import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';

let server;
let browser;
before(async () => {
  // A private dependency cache: other browser tests run Vite in parallel, and a
  // shared cache re-optimising mid-test reloads this page.
  server = await createServer({
    configFile: false,
    cacheDir: 'node_modules/.vite-image-export-test',
    server: {host: '127.0.0.1', port: 0},
  });
  await server.listen(0);
  browser = await chromium.launch({channel: 'chrome', headless: true});
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function fixture(t) {
  const page = await browser.newPage();
  t.after(() => page.close());
  page.setDefaultTimeout(10000);
  const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
  await page.route(url, (route) => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><meta charset="utf-8"><main class="de-root de-prose"></main><script type="module" src="/tests/image-export.fixture.jsx"></script>',
  }));
  await page.goto(url);
  return page;
}

async function download(root, name, format) {
  await root.hover();
  const trigger = root.getByRole('button', {name: '下载', exact: true});
  if (format) await trigger.click();
  const button = format ? root.getByRole('button', {name: '下载 ' + format}) : trigger;
  const [file] = await Promise.all([root.page().waitForEvent('download'), button.click()]);
  assert.equal(file.suggestedFilename(), name);
  return readFile(await file.path());
}

test('MDX data SVG downloads and copies a high-resolution PNG without following its link', async (t) => {
  const page = await fixture(t);
  const image = page.locator('.de-document-image').first();
  const trigger = image.getByRole('button', {name: '下载', exact: true});
  await trigger.focus();
  await page.keyboard.press('Enter');
  await image.getByRole('button', {name: '下载 SVG'}).waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  const png = await download(image, '示意图.png', 'PNG');
  assert.equal(png.readUInt32BE(16), 960);
  assert.equal(png.readUInt32BE(20), 480);
  const original = await download(image, '示意图.svg', 'SVG');
  assert.match(original.toString(), /width="160" height="80"/);
  assert.equal(new URL(page.url()).hash, '');

  // Inspect the clipboard payload without changing the user's clipboard.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {
      async write([item]) {
        const image = await createImageBitmap(await item.getType('image/png'));
        window.copiedWidth = image.width;
      },
    }});
  });
  const copy = image.getByRole('button', {name: '复制图片'});
  await copy.click();
  await page.getByText('图片已复制').waitFor();
  assert.equal(await page.evaluate(() => window.copiedWidth), 960);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value: undefined}));
  await copy.click();
  await page.getByText('当前浏览器不支持复制图片').waitFor();
  const bitmap = await download(page.locator('.de-document-image').last(), '位图.png');
  assert.equal(bitmap.readUInt32BE(16), 1);
});

test('Board SVG embeds computed theme styles and background and rasterizes independently', async (t) => {
  const page = await fixture(t);
  const board = page.locator('.de-diagram');
  await board.locator('.de-board__node').first().waitFor();
  await page.addStyleTag({content: `
    [data-theme=dark] .de-diagram-inline-canvas { background-color: #123456 !important }
    [data-theme=dark] .de-board__node-label { fill: white }
  `});
  for (const theme of ['light', 'dark']) {
    await page.evaluate((theme) => document.documentElement.dataset.theme = theme, theme);
    const svg = (await download(board, '流程.svg', 'SVG')).toString();
    await board.evaluate((element, svg) => {
      const clone = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
      const original = element.querySelector('svg.de-board__svg');
      if (clone.localName !== 'svg' || !clone.hasAttribute('width') || !clone.hasAttribute('height')) throw Error('Invalid SVG');
      const background = getComputedStyle(element.querySelector('.de-diagram-inline-canvas')).backgroundColor;
      if (clone.firstElementChild.getAttribute('fill') !== background) throw Error('Wrong background');
      if (clone.querySelector('.de-board__edge-hit')) throw Error('Unexpected hit target');
      for (const [selector, keys] of [
        ['.de-board__node-label', ['fill', 'font-family', 'font-size', 'font-weight', 'dominant-baseline']],
        ['.de-board__edge-path', ['stroke', 'stroke-width', 'stroke-dasharray']],
      ]) {
        const expected = getComputedStyle(original.querySelector(selector));
        const actual = clone.querySelector(selector).style;
        for (const key of keys) {
          if (actual.getPropertyValue(key) !== expected.getPropertyValue(key)) throw Error('Wrong ' + key);
        }
      }
    }, svg);
  }
  const width = (await board.locator('.de-board__svg').boundingBox()).width;
  const png = await download(board, '流程.png', 'PNG');
  assert.ok(png.readUInt32BE(16) >= width * 3);
  assert.equal(await page.getByRole('dialog').count(), 0);
});
