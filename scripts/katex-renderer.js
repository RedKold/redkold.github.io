'use strict';

// markdown-it-katex 自带的是远古 KaTeX（node_modules/markdown-it-katex/node_modules/katex = 0.6.0），
// 它既无法解析中文（\text{如果} 会直接报错），生成的 DOM 也和主题里随包发行的
// KaTeX 0.18 样式表（themes/ink/source/css/katex.min.css）对不上。
//
// 这里仍然让 markdown-it-katex 负责识别 $...$ / $$...$$ 这些标记，
// 但把最终的渲染换成站点依赖里的 KaTeX 0.18。
const katex = require('katex');

function renderTex(tex, displayMode) {
  return katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: 'ignore'
  });
}

hexo.extend.filter.register('markdown-it:renderer', function (md) {
  if (!md || !md.renderer || !md.renderer.rules) return;

  md.renderer.rules.math_inline = (tokens, idx) => renderTex(tokens[idx].content, false);
  md.renderer.rules.math_block = (tokens, idx) => `<p>${renderTex(tokens[idx].content, true)}</p>\n`;
});
