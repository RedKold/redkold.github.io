'use strict';

const CANONICAL = {
  note: 'note', default: 'note', info: 'note', primary: 'note',
  tip: 'tip', hint: 'tip', important: 'summary', abstract: 'summary',
  caution: 'danger', failure: 'danger', fail: 'danger', bug: 'danger',
  todo: 'update', done: 'success', check: 'success', quote: 'note', cite: 'note',
  success: 'success',
  warning: 'warning',
  danger: 'danger', error: 'danger',
  question: 'question', faq: 'question',
  summary: 'summary',
  update: 'update',
  example: 'example',
  help: 'help',
  figure: 'figure'
};

// 标题 + 图标路径（24×24 网格，线性描边，便于扁平化呈现）
const META = {
  note: {
    title: '注释',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M12 11.3v5"/><path d="M12 8h.01"/>'
  },
  tip: {
    title: '提示',
    icon: '<path d="M12 3.5a6 6 0 0 0-3.7 10.7c.5.4.8 1 .8 1.6v.7h5.8v-.7c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3.5Z"/><path d="M9.6 19.6h4.8"/>'
  },
  success: {
    title: '成功',
    icon: '<circle cx="12" cy="12" r="9"/><path d="m8.4 12.4 2.6 2.6 4.6-5.2"/>'
  },
  warning: {
    title: '警告',
    icon: '<path d="M12 4.4 3.6 19h16.8L12 4.4Z"/><path d="M12 10.2v3.6"/><path d="M12 16.8h.01"/>'
  },
  danger: {
    title: '危险',
    icon: '<path d="M8.7 3.6h6.6l4.1 4.1v6.6l-4.1 4.1H8.7l-4.1-4.1V7.7l4.1-4.1Z"/><path d="M12 8.2v4.4"/><path d="M12 15.9h.01"/>'
  },
  question: {
    title: '问题',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M9.7 9.6a2.4 2.4 0 1 1 3.2 2.3c-.6.3-.9.8-.9 1.5v.5"/><path d="M12 17h.01"/>'
  },
  summary: {
    title: '小结',
    icon: '<path d="M7 4h10v16l-5-3.4L7 20V4Z"/>'
  },
  update: {
    title: '更新',
    icon: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.2v4.6h-4.6"/>'
  },
  example: {
    title: '示例',
    icon: '<path d="m9 7.6-4.4 4.4L9 16.4"/><path d="m15 7.6 4.4 4.4L15 16.4"/>'
  },
  help: {
    title: '帮助',
    icon: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.2"/><path d="m6.1 6.1 3.4 3.4M17.9 6.1l-3.4 3.4M6.1 17.9l3.4-3.4M17.9 17.9l-3.4-3.4"/>'
  },
  figure: {
    title: '图注',
    icon: '<rect x="3.6" y="5.2" width="16.8" height="13.6" rx="2"/><circle cx="9" cy="10.2" r="1.5"/><path d="m4.7 17.6 4.5-4.5 3.4 3.4 2.6-2.6 4.1 4.1"/>'
  }
};

const ICON = (paths) =>
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"'
  + ' stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'
  + ' aria-hidden="true" focusable="false">' + paths + '</svg>';


function head(type, title, collapsible) {
  const meta = META[type];
  const tag = collapsible ? 'summary' : 'div';
  return `<${tag} class="note-head"><span class="note-icon">${ICON(meta.icon)}</span>`
    + `<span class="note-title">${title || meta.title}</span>`
    + (collapsible ? '<span class="note-chevron" aria-hidden="true">⌄</span>' : '')
    + `</${tag}>`;
}

// Transform parsed Markdown tokens so code fences and nested quotations stay intact.
function calloutPlugin(md) {
  md.core.ruler.after('inline', 'ink-callouts', function (state) {
    const stack = [];
    const pairs = [];
    state.tokens.forEach((token, i) => {
      if (token.type === 'blockquote_open') stack.push(i);
      if (token.type === 'blockquote_close') pairs.push([stack.pop(), i]);
    });
    pairs.forEach(([start, end]) => {
      const tokens = state.tokens;
      const inline = tokens[start + 2];
      if (tokens[start + 1]?.type !== 'paragraph_open' || inline?.type !== 'inline') return;
      const match = inline.content.match(/^\[!\s*([a-z]+)\s*\]([+-])?[^\S\n]*([^\n]*)(?:\n|$)/i);
      const type = match && CANONICAL[match[1].toLowerCase()];
      if (!type) return;
      const title = md.renderInline(match[3].trim(), state.env);
      const collapse = !!match[2];
      const tag = collapse ? 'details' : 'div';
      function html(token, content) {
        token.type = 'html_block'; token.tag = ''; token.nesting = 0; token.content = content;
      }
      html(tokens[start], `<${tag} class="note note-${type}"${collapse ? (match[2] === '+' ? ' open' : '') : ' role="note"'}>`
        + head(type, title, collapse) + '<div class="note-body">\n');
      html(tokens[end], `</div></${tag}>\n`);
      inline.content = inline.content.slice(match[0].length);
      inline.children = [];
      md.inline.parse(inline.content, md, state.env, inline.children);
      if (!inline.content) {
        html(tokens[start + 1], '');
        html(inline, '');
        html(tokens[start + 3], '');
      }
    });
  });
}

module.exports = { CANONICAL, META, head, calloutPlugin };
