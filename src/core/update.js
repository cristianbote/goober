export { extractCss } from './get-sheet';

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
