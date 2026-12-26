import { getSheet } from './get-sheet';
/**
 * Extracts and wipes the cache
 * @returns {String}
 */
export let extractCss = (target) => {
    let sheet = getSheet(target);
    // Reuse the parameter once the target has been resolved.
    target = sheet.data;
    sheet.data = '';
    return target;
};

/**
 * Updates the target and keeps a local cache
 * @param {String} css
 * @param {Object} sheet
 * @param {Boolean} append
 * @param {?String} cssToReplace
 */
export let update = (css, sheet, append, cssToReplace) =>
    cssToReplace && sheet.data.includes(cssToReplace)
        ? (sheet.data = sheet.data.replace(cssToReplace, css))
        : sheet.data.includes(css) ||
          (sheet.data = append ? css + sheet.data : sheet.data + css);
