'use strict';

const loadConfig = require('./lib/config');
const registerTag = require('./lib/tag');
const registerFilter = require('./lib/filter');

// Load configuration
const config = loadConfig(hexo);

// Skip if disabled
if (!config.enable) {
    return;
}

// Register tag: {% waterfall n %} ... {% endwaterfall %}
hexo.extend.tag.register('waterfall', registerTag(hexo, config), { ends: true });

// Register filter: inject CSS and JS after HTML render
hexo.extend.filter.register('after_render:html', registerFilter(hexo, config));
