'use strict';

const { calloutPlugin } = require('./lib/callout');
hexo.extend.filter.register('markdown-it:renderer', calloutPlugin);
