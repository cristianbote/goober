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
 * Updates the target from a single read of its current CSS.
 * @param {String} css
 * @param {Object} sheet
 * @param {Boolean} append
 * @param {?String} cssToReplace
 * @param {String} [data] Current text of the sheet
 */
export let update = (css, sheet, append, cssToReplace, data = sheet.data) =>
    cssToReplace && data.includes(cssToReplace)
        ? (sheet.data = data.replace(cssToReplace, css))
        : data.includes(css) || (sheet.data = append ? css + data : data + css);
