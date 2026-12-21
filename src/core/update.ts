import { getSheet } from './get-sheet';

// The CSS each sheet received, so renders don't search a growing sheet for CSS it already has
let written = new WeakMap();

/**
 * Returns the CSS written so far and clears it
 */
export let extractCss = (target?: Element | ShadowRoot | { data: string }): string => {
    let sheet = getSheet(target);
    let out = sheet.data;
    sheet.data = '';
    written.delete(sheet);
    return out;
};

/**
 * Writes `css` unless the sheet has it, or replaces `cssToReplace` with it.
 * @param {Boolean} prepend Write it first, so rules written later win
 */
export let update = (css, sheet, prepend, cssToReplace) => {
    let seen = written.get(sheet);
    if (!seen) written.set(sheet, (seen = new Set()));
    if (seen.has(css) && !cssToReplace) return;

    // Searches start after a `}`, so `a{}` doesn't match the end of `.card a{}`. Server CSS
    // can start with whitespace.
    let rules = '}' + sheet.data.trimStart();
    if (cssToReplace && rules.includes('}' + cssToReplace)) {
        sheet.data = rules.replace('}' + cssToReplace, () => '}' + css).slice(1);
        // CSS that overlapped the replaced text may be gone too
        seen.clear();
    } else if (!seen.has(css)) {
        seen.add(css);
        // The sheet can hold CSS from the server already
        if (!rules.includes('}' + css)) sheet.data = prepend ? css + sheet.data : sheet.data + css;
    }
};
