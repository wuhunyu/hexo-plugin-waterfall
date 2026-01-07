'use strict';

const templates = require('./templates');

/**
 * Extract attribute value from img tag
 * @param {string} imgTag - The full img tag string
 * @param {string} attrName - Attribute name to extract
 * @returns {string} Attribute value or empty string
 */
function extractAttribute(imgTag, attrName) {
    // Match both single and double quotes
    const regex = new RegExp(attrName + '=["\']([^"\']*)["\']', 'i');
    const match = imgTag.match(regex);
    return match ? match[1] : '';
}

/**
 * Parse img tags from content
 * @param {string} content - HTML content containing img tags
 * @returns {Array} Array of image objects {src, alt}
 */
function parseImages(content) {
    const images = [];
    // Match all <img> tags
    const imgTagRegex = /<img\s+[^>]*\/?>/gi;
    let match;

    while ((match = imgTagRegex.exec(content)) !== null) {
        const imgTag = match[0];
        const src = extractAttribute(imgTag, 'src');

        // Only add if src exists
        if (src) {
            images.push({
                src: src,
                alt: extractAttribute(imgTag, 'alt')
            });
        }
    }

    return images;
}

/**
 * Register waterfall tag handler
 * @param {object} hexo - Hexo instance
 * @param {object} config - Plugin configuration
 * @returns {function} Tag handler function
 */
module.exports = function (hexo, config) {
    return function (args, content) {
        // Parse columns from args, fallback to config default
        // Validate range: 1-12
        let columns = parseInt(args[0], 10) || config.columns;
        columns = Math.min(Math.max(columns, 1), 12);

        // Parse images from content
        const images = parseImages(content);

        if (images.length === 0) {
            return '';
        }

        // Generate HTML
        return templates.renderTagHtml(images, columns, config);
    };
};
