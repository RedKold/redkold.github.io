'use strict';

const { CANONICAL, head } = require('../../../scripts/lib/callout');

// Preserve existing Hexo note tags alongside Markdown callouts.
const noteTag = (args, content) => {
  const type = CANONICAL[(args[0] || 'note').toLowerCase()] || 'note';
  const title = hexo.render.renderSync({ text: args.slice(1).join(' '), engine: 'markdown' }).replace(/^<p>|<\/p>\s*$/g, '');
  const body = hexo.render.renderSync({ text: content, engine: 'markdown' });
  return `<div class="note note-${type}" role="note">${head(type, title, false)}`
    + `<div class="note-body">${body}</div></div>`;
};

hexo.extend.tag.register('note', noteTag, { ends: true });
hexo.extend.tag.register('subnote', noteTag, { ends: true });
