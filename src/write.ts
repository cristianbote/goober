import { compile } from './compile';
import { hash } from './hash';
import { prefixer } from './settings';
import { getSheet, type Sheet, type Target } from './sheet';

/**
 * What `this` can carry for `css`, `glob`, `keyframes` and `styled`: a target, set with
 * `css.bind({ target })`, and an internal hook for the global-styles addon, which writes the
 * CSS itself so it can replace what it wrote before.
 */
export interface Options {
    target?: Target;
    write?: (sheet: Sheet, css: string) => void;
}

interface Entry {
    name: string;
    css: string;
    /** Where the CSS was last found in a sheet, ahead of the classes that must follow it */
    position?: number;
}

/** Styles by kind and text, and the classes that must come after them */
const entries = new Map<string, Entry>();

/**
 * Compiled CSS by name. A name is a hash of the text and the kind of CSS, so names of all
 * kinds can share one map.
 */
const cssByName = new Map<string, string>();

// Caches start over when full, instead of growing for as long as a server runs
const MAX_ENTRIES = 5000;

export const clearCaches = (): void => {
    entries.clear();
    cssByName.clear();
};

/**
 * Writes the CSS for styles given as CSS text to the sheet of `this`, and returns their name.
 *
 * @param opening What the name goes after to open the CSS: `.` for a class, `@keyframes `
 *   for keyframes, or nothing for global CSS
 * @param classesAfter Classes passed in from outside, such as an extending component's: their
 *   styles must win, and with equal specificity the later rule wins, so this CSS goes before
 *   theirs
 */
export const write = (
    context: unknown,
    text: string,
    opening: string,
    classesAfter = ''
): string => {
    // The common case, a class with no classes after it, is keyed by the text alone: a template
    // without interpolations gives the same string each time, with its hash cached, while a
    // longer key is a new string to hash on every call. CSS text never holds a NUL, so keys
    // can't run together.
    const key =
        opening == '.' && !classesAfter ? text : opening + '\0' + text + '\0' + classesAfter;
    let entry = entries.get(key);

    if (!entry) {
        if (entries.size >= MAX_ENTRIES) clearCaches();
        const name = hash(text + opening);
        let css = cssByName.get(name);
        if (css == null) {
            css = compile(text, opening && opening + name, prefixer);
            cssByName.set(name, css);
        }
        entries.set(key, (entry = { name, css }));
    }

    const options = optionsOf(context);
    const sheet = getSheet(options.target);
    if (options.write) options.write(sheet, entry.css);
    else place(sheet, entry, classesAfter);

    return entry.name;
};

/**
 * The options in `this`. Sloppy-mode code calls functions with the global object as `this`,
 * and its globals mustn't count as options.
 */
const optionsOf = (context: unknown): Options =>
    context && !(context as typeof globalThis).Math ? (context as Options) : {};

/** Writes an entry's CSS to the sheet unless it is there, ahead of `classesAfter` */
const place = (sheet: Sheet, entry: Entry, classesAfter: string): void => {
    const { css } = entry;

    // Fast path: the CSS is where it was last found. Anything written or moved in front of it
    // since then would have shifted it. A slice compares faster than `startsWith` here.
    if (sheet.data.slice(entry.position, (entry.position || 0) + css.length) == css) return;

    // A `}` in front, so CSS is only found at the start of a rule: `a{}` isn't the end of
    // `.card a{}`. CSS from a server can start with whitespace.
    const rules = '}' + sheet.data.trim();

    // Where this CSS must start: before the first rule of the classes that must follow it
    let limit = rules.length - 1;
    for (const className of classesAfter.split(' ')) {
        const classCss = cssByName.get(className);
        const found = classCss ? rules.indexOf('}' + classCss) : -1;
        if (found >= 0 && found < limit) limit = found;
    }

    const found = rules.indexOf('}' + css);
    if (found < 0 || found > limit) {
        // Missing, or too late: take it out, and put it in where it must start
        const rest = rules.replace('}' + css, '}');
        sheet.data = rest.slice(1, limit + 1) + css + rest.slice(limit + 1);
        entry.position = limit;
    } else {
        entry.position = found;
    }
};

export const extractCss = (target?: Target): string => {
    const sheet = getSheet(target);
    const css = sheet.data;
    sheet.data = '';
    return css;
};
