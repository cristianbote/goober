import { getSheet } from './get-sheet';

/**
 * Returns the CSS written so far and clears it
 */
export let extractCss = (target) => {
    let sheet = getSheet(target);
    let out = sheet.data;
    sheet.data = '';
    return out;
};

/**
 * Writes `css` unless the sheet has it, or replaces `cssToReplace` with it.
 * @param {Boolean} prepend Write it first, so rules written later win
 */
export let update = (css, sheet, prepend, cssToReplace) => {
    if (cssToReplace && sheet.data.includes(cssToReplace)) {
        sheet.data = sheet.data.replace(cssToReplace, () => css);
    } else if (!sheet.data.includes(css)) {
        sheet.data = prepend ? css + sheet.data : sheet.data + css;
    }
};
