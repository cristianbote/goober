import { getSheet } from './get-sheet';
/**
 * Extracts and wipes the cache
 * @returns {String}
 */
export let extractCss = (target) => {
    let sheet = getSheet(target);
    let out = sheet.data;
    sheet.data = '';
    return out;
};

/**
 * Updates the target and keeps a local cache
 * @param {Boolean} append
 * @param {Object} sheet
 * @param {?String} cssToReplace
 * @param {String} css
 */
export let update = (append, sheet, cssToReplace, css) =>
    cssToReplace && sheet.data.includes(cssToReplace)
        ? (sheet.data = sheet.data.replace(cssToReplace, css))
        : sheet.data.includes(css) ||
          (sheet.data = append ? css + sheet.data : sheet.data + css);
