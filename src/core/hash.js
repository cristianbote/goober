import { toHash } from './to-hash';
import { update } from './update';
import { astish } from './astish';
import { parse } from './parse';

// Starts over when full, instead of growing for as long as a server runs
let MAX_CACHE_ENTRIES = 5000;
let cache = {};
let cacheEntries = 0;

let stringify = (data) => {
    if (typeof data != 'object') return data;
    let out = '';
    for (let p in data) out += p + stringify(data[p]);
    return out;
};

/**
 * Returns the class name for compiled styles and writes their CSS to the sheet.
 * @param {String|Object} compiled
 * @param {Object} ctx `g` global, `k` keyframes, `o` prepend, `r` last global CSS of a styled component
 */
export let hash = (compiled, sheet, ctx) => {
    let stringifiedCompiled = stringify(compiled);

    // The same CSS parses differently as a global, as keyframes and as a scoped rule
    let key = (ctx.g ? 'g' : ctx.k ? 'k' : 's') + stringifiedCompiled;
    let [className, css] = cache[key] || [];
    if (!className) {
        let ast = typeof compiled == 'object' ? compiled : astish(compiled);

        className = toHash(stringifiedCompiled);
        css = parse(
            ctx.k ? { ['@keyframes ' + className]: ast } : ast,
            ctx.g ? '' : '.' + className
        );
        if (++cacheEntries > MAX_CACHE_ENTRIES) {
            cache = {};
            cacheEntries = 1;
        }
        cache[key] = [className, css];
    }

    // A global styled component replaces its previous render's CSS. Appending isn't enough:
    // CSS already in the sheet isn't written again, so an earlier theme would stay overridden.
    update(css, sheet, ctx.o, ctx.g && ctx.r != css && ctx.r);
    if (ctx.g && ctx.r != null) ctx.r = css;

    return className;
};
