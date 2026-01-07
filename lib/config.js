'use strict';

module.exports = function (hexo) {
    const defaultConfig = {
        enable: true,
        columns: 3,
        gap: '10px',
        borderRadius: '5px',
        lazyload: true,
        lightbox: true
    };

    const config = hexo.config.waterfall || {};
    return Object.assign({}, defaultConfig, config);
};
