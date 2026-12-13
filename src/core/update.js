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

// Remember the last global rule so createGlobalStyles can replace it on theme changes.
let previousGlobal = '';

/**
 * Updates the target from a single read of its current CSS.
 * @param {String} css
 * @param {Object} sheet
 * @param {Boolean} global
 * @param {Boolean} append
 */
export let update = (css, sheet, global, append) => {
    let data = sheet.data;
    if (global && previousGlobal && data.includes(previousGlobal)) {
        sheet.data = data.replace(previousGlobal, css);
    } else if (!data.includes(css)) {
        sheet.data = append ? css + data : data + css;
    }
    if (global) previousGlobal = css;
};
