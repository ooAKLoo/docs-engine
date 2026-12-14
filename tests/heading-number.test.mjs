import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {withHeadingNumber} from '../dist/components/HeadingNumber.js';

const render = (children) => renderToStaticMarkup(createElement('h2', null, withHeadingNumber(children)));

test('wraps a leading section number and keeps the visible text', () => {
  assert.equal(render('1. 业务布局与优先级'), '<h2><span class="de-heading-number">1.</span> 业务布局与优先级</h2>');
  assert.equal(render('2.3 隐性需求'), '<h2><span class="de-heading-number">2.3</span> 隐性需求</h2>');
  assert.equal(
    render(['1.1 标题', createElement('code', {key: 'c'}, 'x')]),
    '<h2><span class="de-heading-number">1.1</span> 标题<code>x</code></h2>',
  );
});

test('leaves headings without a section number untouched', () => {
  assert.equal(render('附录'), '<h2>附录</h2>');
  assert.equal(render('2026 年计划'), '<h2>2026 年计划</h2>');
  assert.equal(render('3D 模型'), '<h2>3D 模型</h2>');
});
