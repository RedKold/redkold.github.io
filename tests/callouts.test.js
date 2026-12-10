'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const MarkdownIt = require('markdown-it');
const { calloutPlugin, CANONICAL } = require('../scripts/lib/callout');
const md = new MarkdownIt().use(calloutPlugin);

test('custom titles replace defaults for every type, with or without a space', () => {
  const { META } = require('../scripts/lib/callout');
  for (const [type, meta] of Object.entries(META)) {
    for (const gap of ['', ' ']) {
      const html = md.render(`>[!${type}]${gap}我的标题\n> 正文内容`);
      assert.match(html, /note-title">我的标题<\/span>/);
      assert.doesNotMatch(html, new RegExp(`note-title">${meta.title}<`));
      assert.equal((html.match(/我的标题/g) || []).length, 1);
      assert.match(html, /note-body">\s*<p>正文内容<\/p>/);
    }
  }
});

test('callout titles render inline Markdown separately from the body', () => {
  const html = md.render('>[! Note] **温故而知新**\n> 第一段\n>\n> - 一个列表项');
  assert.match(html, /note-title"><strong>温故而知新<\/strong>/);
  assert.match(html, /note-body">\s*<p>第一段<\/p>/);
  assert.match(html, /<li>一个列表项<\/li>/);
  assert.equal((html.match(/温故而知新/g) || []).length, 1);
});

test('supported aliases resolve and unknown types remain quotations', () => {
  for (const alias of Object.keys(CANONICAL)) {
    assert.match(md.render(`> [!${alias}]\n> 内容`), new RegExp(`note-${CANONICAL[alias]}`));
  }
  assert.match(md.render('> [!unknown] 保留'), /<blockquote>/);
});

test('nested callouts preserve nesting and open/closed details', () => {
  const html = md.render('> [!note] 外层\n> 正文\n>\n> > [!tip]- 内层\n> > 内容\n\n> [!important]+ 展开\n> 内容');
  assert.match(html, /<details class="note note-tip">/);
  assert.match(html, /<details class="note note-summary" open>/);
  assert.match(html, /<summary class="note-head">/);
  assert.match(html, /<p>内容<\/p>\s*<\/div><\/details>\s*<\/div><\/div>/);
});

test('fenced code and inline markers remain untouched', () => {
  const html = md.render('```markdown\n> [!note] 示例\n```\n\n普通文本 [!tip]\n\n    > [!warning] 缩进代码');
  assert.doesNotMatch(html, /class="note /);
  assert.match(html, /&gt; \[!note\] 示例/);
  assert.match(html, /&gt; \[!warning\] 缩进代码/);
});

test('blank titles use defaults and title-only blocks remain valid', () => {
  assert.match(md.render('> [!note]\n> 正文'), /note-title">注释<\/span>/);
  const html = md.render('> [!tip] 只有标题');
  assert.match(html, /note-title">只有标题<\/span>/);
  assert.doesNotMatch(html, /<p>/);
});
