'use strict';

// 统计中文字数与英文词数，返回 { words, minutes }
hexo.extend.helper.register('reading_stats', function (html) {
  if (!html) return { words: 0, minutes: 1 };
  const text = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ');
  const cjk = (text.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) || []).length;
  const latin = (text.replace(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  const words = cjk + latin;
  const minutes = Math.max(1, Math.round(cjk / 320 + latin / 200));
  return { words: words, minutes: minutes };
});

// 同步渲染 markdown（用于说说等 _data 内容）
hexo.extend.helper.register('md', function (text) {
  if (!text) return '';
  return hexo.render.renderSync({ text: text, engine: 'markdown' });
});

// 读取 source/_shuoshuo/*.md，返回 [{date, content}]
hexo.extend.helper.register('shuoshuo_md', function () {
  const fs = require('fs');
  const path = require('path');
  const jsYaml = require('js-yaml');
  const dir = path.join(hexo.source_dir, '_shuoshuo');
  const items = [];

  try {
    if (!fs.existsSync(dir)) return items;
    const files = fs.readdirSync(dir)
      .filter(f => /\.(md|markdown)$/i.test(f) && !/^README/i.test(f))
      .sort();

    files.forEach(file => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const m = raw.match(/^---\n?([\s\S]*?)\n?---\n?([\s\S]*)$/);
      let date = '';
      let content = raw.trim();
      if (m) {
        try {
          const fm = jsYaml.load(m[1]) || {};
          date = fm.date || '';
        } catch (e) { /* 忽略解析错误 */ }
        content = (m[2] || '').trim();
      }
      items.push({ date: date, content: content });
    });
  } catch (e) { /* 忽略 */ }

  return items;
});
