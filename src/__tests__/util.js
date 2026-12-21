/** The id of the <style> element the library writes to and hydrates from. */
export const STYLE_ID = '_goober';

/**
 * Normalizes CSS text for comparison: whitespace runs become one space, and whitespace
 * around `{`, `}`, `,` and `;` is removed. Declarations themselves must be written as
 * `property:value;` (no space around the colon).
 */
export const norm = (css) =>
    css
        .replace(/\s+/g, ' ')
        .replace(/ ?([{},;]) ?/g, '$1')
        .trim();

/** The class names of a rendered element. */
export const classes = (el) => el.getAttribute('class').split(' ').filter(Boolean);
