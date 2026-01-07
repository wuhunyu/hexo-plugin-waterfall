'use strict';

const { WATERFALL_CONTAINER } = require('./consts');
const templates = require('./templates');

/**
 * Register filter to inject CSS and JS
 * @param {object} hexo - Hexo instance
 * @param {object} config - Plugin configuration
 * @returns {function} Filter handler function
 */
module.exports = function (hexo, config) {
    return function (str) {
        // Only inject if page contains waterfall container
        if (str.indexOf(WATERFALL_CONTAINER) === -1) {
            return str;
        }

        const assets = templates.renderInjectedAssets(config);

        // Inject before </body>
        return str.replace('</body>', assets + '</body>');
    };
};
