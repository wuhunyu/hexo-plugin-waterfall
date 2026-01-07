'use strict';

const { WATERFALL_CONTAINER, WATERFALL_ITEM } = require('./consts');

/**
 * Escape HTML special characters to prevent XSS
 * @param {string} str - Input string
 * @returns {string} Escaped string
 */
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

/**
 * Sanitize CSS value to prevent CSS injection
 * @param {string} value - CSS value
 * @param {string} defaultValue - Default fallback value
 * @returns {string} Sanitized value
 */
function sanitizeCssValue(value, defaultValue) {
    if (!value) return defaultValue;
    // Only allow valid CSS length values
    if (/^[\d.]+(px|em|rem|%|vw|vh)?$/.test(String(value))) {
        return value;
    }
    return defaultValue;
}

/**
 * Generate HTML for the waterfall tag
 * @param {Array} images - Array of image objects {src, alt}
 * @param {number} columns - Number of columns
 * @param {object} config - Plugin configuration
 * @returns {string} HTML string
 */
exports.renderTagHtml = function (images, columns, config) {
    const imagesHtml = images.map((img, index) => {
        const safeSrc = escapeHtml(img.src);
        const safeAlt = escapeHtml(img.alt || '');
        const src = config.lazyload ? '' : safeSrc;
        const dataSrc = config.lazyload ? `data-src="${safeSrc}"` : '';
        const lazyClass = config.lazyload ? 'waterfall-lazy' : '';
        const clickHandler = config.lightbox ? `onclick="event.stopPropagation(); event.preventDefault(); waterfallLightbox.open(this, ${index})"` : '';

        return `
            <div class="${WATERFALL_ITEM}">
                <img src="${src}" ${dataSrc} alt="${safeAlt}" class="${lazyClass}" ${clickHandler}/>
            </div>
        `;
    }).join('');

    return `
        <div class="${WATERFALL_CONTAINER}" style="--wf-columns: ${columns};" data-columns="${columns}">
            ${imagesHtml}
        </div>
    `;
};

/**
 * Generate CSS and JS to inject into the page
 * @param {object} config - Plugin configuration
 * @returns {string} CSS and JS string
 */
exports.renderInjectedAssets = function (config) {
    // Sanitize CSS values
    const safeGap = sanitizeCssValue(config.gap, '10px');
    const safeBorderRadius = sanitizeCssValue(config.borderRadius, '5px');
    const safeColumns = Math.min(Math.max(parseInt(config.columns, 10) || 3, 1), 12);

    const css = `
<style>
/* Waterfall Container */
.${WATERFALL_CONTAINER} {
    column-count: var(--wf-columns, ${safeColumns});
    column-gap: ${safeGap};
    width: 100%;
}

/* Waterfall Item */
.${WATERFALL_ITEM} {
    break-inside: avoid;
    margin-bottom: ${safeGap};
}

.${WATERFALL_ITEM} img {
    width: 100%;
    display: block;
    border-radius: ${safeBorderRadius};
    transition: transform 0.3s ease, opacity 0.3s ease;
    cursor: ${config.lightbox ? 'pointer' : 'default'};
}

.${WATERFALL_ITEM} img:hover {
    transform: scale(1.02);
}

/* Lazy Loading Styles */
.waterfall-lazy {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: waterfall-shimmer 1.5s infinite;
    min-height: 150px;
    opacity: 0;
}

.waterfall-lazy.loaded {
    background: none;
    animation: none;
    opacity: 1;
    min-height: auto;
}

.waterfall-lazy.error {
    background: #f5f5f5;
    animation: none;
    opacity: 1;
    min-height: 100px;
}

@keyframes waterfall-shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}

/* Lightbox Styles */
.waterfall-lightbox-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.9);
    z-index: 9999;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
}

.waterfall-lightbox-overlay.active {
    opacity: 1;
    pointer-events: auto;
}

.waterfall-lightbox-content {
    position: relative;
    max-width: 90vw;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.waterfall-lightbox-content img {
    max-width: 100%;
    max-height: 75vh;
    object-fit: contain;
    border-radius: 4px;
}

.waterfall-lightbox-caption {
    color: #fff;
    text-align: center;
    padding: 15px 20px;
    font-size: 14px;
    max-width: 80vw;
}

.waterfall-lightbox-close {
    position: absolute;
    top: 20px;
    right: 20px;
    color: #fff;
    font-size: 30px;
    cursor: pointer;
    z-index: 10001;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s ease;
}

.waterfall-lightbox-close:hover {
    transform: scale(1.1);
}

.waterfall-lightbox-nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    color: #fff;
    font-size: 40px;
    cursor: pointer;
    padding: 20px;
    user-select: none;
    transition: opacity 0.2s ease;
    z-index: 10001;
}

.waterfall-lightbox-nav:hover {
    opacity: 0.7;
}

.waterfall-lightbox-prev {
    left: 20px;
}

.waterfall-lightbox-next {
    right: 20px;
}

.waterfall-lightbox-counter {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    color: rgba(255, 255, 255, 0.7);
    font-size: 14px;
}

/* Responsive Breakpoints */
@media (max-width: 768px) {
    .${WATERFALL_CONTAINER} {
        column-count: 2 !important;
    }

    .waterfall-lightbox-nav {
        font-size: 30px;
        padding: 10px;
    }

    .waterfall-lightbox-prev {
        left: 10px;
    }

    .waterfall-lightbox-next {
        right: 10px;
    }
}

@media (max-width: 480px) {
    .${WATERFALL_CONTAINER} {
        column-count: 1 !important;
    }
}
</style>`;

    let script = '';

    // Lazy loading script
    if (config.lazyload) {
        script += `
<script>
(function() {
    var lazyImages = document.querySelectorAll('.waterfall-lazy');

    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    var img = entry.target;
                    var src = img.getAttribute('data-src');
                    if (src) {
                        img.src = src;
                        img.onload = function() {
                            img.classList.add('loaded');
                        };
                        img.onerror = function() {
                            img.classList.add('loaded');
                            img.classList.add('error');
                        };
                        img.removeAttribute('data-src');
                    }
                    observer.unobserve(img);
                }
            });
        }, { rootMargin: '50px' });

        lazyImages.forEach(function(img) {
            observer.observe(img);
        });
    } else {
        // Fallback for browsers without IntersectionObserver
        lazyImages.forEach(function(img) {
            var src = img.getAttribute('data-src');
            if (src) {
                img.src = src;
                img.onload = function() {
                    img.classList.add('loaded');
                };
                img.onerror = function() {
                    img.classList.add('loaded');
                    img.classList.add('error');
                };
            }
        });
    }
})();
</script>`;
    }

    // Lightbox script
    if (config.lightbox) {
        script += `
<script>
var waterfallLightbox = (function() {
    var overlay = null;
    var images = [];
    var currentIndex = 0;

    function createOverlay() {
        if (overlay) return;

        overlay = document.createElement('div');
        overlay.className = 'waterfall-lightbox-overlay';
        overlay.innerHTML =
            '<span class="waterfall-lightbox-close">&times;</span>' +
            '<span class="waterfall-lightbox-nav waterfall-lightbox-prev">&#10094;</span>' +
            '<span class="waterfall-lightbox-nav waterfall-lightbox-next">&#10095;</span>' +
            '<div class="waterfall-lightbox-content">' +
                '<img src="" alt=""/>' +
                '<div class="waterfall-lightbox-caption"></div>' +
            '</div>' +
            '<div class="waterfall-lightbox-counter"></div>';

        document.body.appendChild(overlay);

        // Close button
        overlay.querySelector('.waterfall-lightbox-close').addEventListener('click', function(e) {
            e.stopPropagation();
            e.preventDefault();
            close();
        });

        // Nav buttons
        overlay.querySelector('.waterfall-lightbox-prev').addEventListener('click', function(e) {
            e.stopPropagation();
            prev();
        });
        overlay.querySelector('.waterfall-lightbox-next').addEventListener('click', function(e) {
            e.stopPropagation();
            next();
        });

        // Close on overlay click
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                close();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', handleKeydown);
    }

    function handleKeydown(e) {
        if (!overlay || !overlay.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                close();
                break;
            case 'ArrowLeft':
                prev();
                break;
            case 'ArrowRight':
                next();
                break;
        }
    }

    function collectImages(clickedImg) {
        var container = clickedImg.closest('.${WATERFALL_CONTAINER}');
        var imgs = container.querySelectorAll('.${WATERFALL_ITEM} img');
        images = Array.prototype.map.call(imgs, function(img) {
            return {
                src: img.getAttribute('data-src') || img.src,
                alt: img.alt || ''
            };
        });
    }

    function showImage(index) {
        if (index < 0 || index >= images.length) return;

        currentIndex = index;
        var img = overlay.querySelector('.waterfall-lightbox-content img');
        var caption = overlay.querySelector('.waterfall-lightbox-caption');
        var counter = overlay.querySelector('.waterfall-lightbox-counter');

        img.src = images[index].src;
        img.alt = images[index].alt;
        caption.textContent = images[index].alt;
        caption.style.display = images[index].alt ? 'block' : 'none';
        counter.textContent = (index + 1) + ' / ' + images.length;

        // Show/hide nav buttons
        overlay.querySelector('.waterfall-lightbox-prev').style.display = images.length > 1 ? 'block' : 'none';
        overlay.querySelector('.waterfall-lightbox-next').style.display = images.length > 1 ? 'block' : 'none';
    }

    function open(clickedImg, index) {
        createOverlay();
        collectImages(clickedImg);
        showImage(index);

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        // Show overlay with animation
        requestAnimationFrame(function() {
            overlay.classList.add('active');
        });
    }

    function close() {
        if (!overlay) return;

        overlay.classList.remove('active');
        document.body.style.overflow = '';

        setTimeout(function() {
            images = [];
            currentIndex = 0;
        }, 300);
    }

    function prev() {
        var newIndex = currentIndex - 1;
        if (newIndex < 0) newIndex = images.length - 1;
        showImage(newIndex);
    }

    function next() {
        var newIndex = currentIndex + 1;
        if (newIndex >= images.length) newIndex = 0;
        showImage(newIndex);
    }

    return {
        open: open,
        close: close,
        prev: prev,
        next: next
    };
})();
</script>`;
    }

    return css + script;
};
