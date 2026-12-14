import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {withImageToolbar} from '../dist/components/DocumentImage.js';
import {imageFileName, isSvgSource, pngDimensions, serializeBoardSvg} from '../dist/components/ImageExport.js';

test('image filenames preserve meaningful names and remove asset hashes', () => {
  assert.equal(imageFileName('/img/ai-toy-path-a9003f286a78334f1d48dcb71e2eaf59.png?v=2#x', ''), 'ai-toy-path.png');
  assert.equal(imageFileName('/%E5%9B%BE.v2-abcdef12.svg', '', 'png'), '图.v2.png');
  assert.equal(imageFileName('/demo-2024.jpg', 'ignored'), 'demo-2024.jpg');
  assert.equal(imageFileName('data:image/svg+xml;charset=utf-8,%3Csvg%3E', '图: 示意/图?*'), '图 示意图.svg');
  assert.equal(imageFileName('data:image/webp;base64,X', '  '), 'image.webp');
  assert.equal(imageFileName('data:image/svg+xml;base64,X', '参照婚礼设计的生日流程：婚礼有请柬', 'png'), '参照婚礼设计的生日流程.png');
  assert.equal(imageFileName('', '好'.repeat(99), 'png'), '好'.repeat(60) + '.png');
  assert.ok(isSvgSource('/image.SVG?x=1#part'));
  assert.ok(isSvgSource('data:image/svg+xml;base64,aaa'));
  assert.equal(isSvgSource('data:image/png;base64,aaa'), false);
  assert.equal(isSvgSource('/image.png?name=x.svg'), false);
});

test('PNG respects intrinsic resolution, 3x display width and the cap', () => {
  assert.deepEqual(pngDimensions(160, 80, 320), {width: 960, height: 480});
  assert.deepEqual(pngDimensions(2000, 500, 100), {width: 2000, height: 500});
  assert.deepEqual(pngDimensions(5000, 2500, 1800), {width: 4096, height: 2048});
});

test('MDX image toolbar renders on the server and passes attributes to the theme', () => {
  const Image = withImageToolbar((props) => createElement('img', {...props, className: 'mdx'}));
  const html = renderToStaticMarkup(createElement(Image, {src: 'demo.svg', width: 100, height: 50}));
  assert.match(html, /<img src="demo.svg" width="100" height="50" class="mdx"/);
  assert.match(html, /aria-label="复制图片"/);
  assert.match(html, /aria-expanded="false"/);
});

test('Board serialization inlines computed styles, preserves viewBox offsets and skips helpers', (t) => {
  class Element {
    constructor(tag, computed = {}) {
      this.tag = tag;
      this.computed = computed;
      this.attributes = {};
      this.styles = {};
      this.style = {setProperty: (key, value) => { if (value) this.styles[key] = value; }};
      this.childNodes = [];
    }
    cloneNode() { return new Element(this.tag); }
    append(child) { this.childNodes.push(child); }
    prepend(child) { this.childNodes.unshift(child); }
    setAttribute(key, value) { this.attributes[key] = value; }
    setAttributeNS(_, key, value) { this.setAttribute(key, value); }
    removeAttribute(key) { delete this.attributes[key]; }
    matches(selector) { return selector.split(',').includes(this.tag); }
  }
  // Node has no browser DOM. Capture the tree passed to XMLSerializer.
  const globals = {
    SVGElement: Element,
    getComputedStyle: (el) => ({...el.computed, getPropertyValue: (key) => el.computed[key]}),
    XMLSerializer: class { serializeToString(node) { return JSON.stringify(node); } },
  };
  for (const [key, value] of Object.entries(globals)) {
    assert.equal(globalThis[key], undefined);
    globalThis[key] = value;
    t.after(() => { delete globalThis[key]; });
  }
  const svg = new Element('svg');
  svg.viewBox = {baseVal: {x: -5, y: 10, width: 300, height: 150}};
  svg.ownerDocument = {createElementNS: (_, tag) => new Element(tag)};
  svg.parentElement = new Element('div', {backgroundColor: '#223344'});
  svg.append(new Element('text', {fill: '#fff', 'font-size': '15px', 'text-anchor': 'middle'}));
  svg.append(new Element('.de-board__ports'));
  const clone = JSON.parse(serializeBoardSvg(svg));
  assert.deepEqual(clone.attributes, {xmlns: 'http://www.w3.org/2000/svg', width: '300', height: '150'});
  assert.deepEqual(clone.childNodes.map((node) => node.tag), ['rect', 'text']);
  assert.deepEqual(clone.childNodes[0].attributes, {x: '-5', y: '10', width: '300', height: '150', fill: '#223344'});
  assert.deepEqual(clone.childNodes[1].styles, svg.childNodes[0].computed);
  assert.deepEqual(svg.childNodes[0].styles, {});
});
