import { toHash } from './to-hash';
import { update } from './update';
import { astish } from './astish';
import { parse } from './parse';

// Every distinct style adds two entries, so the cache starts over when full, instead of growing
// for as long as a server runs
let MAX_CACHE_ENTRIES = 10000;
let cache = {};
let cacheEntries = 0;

let remember = (key, value) => {
    if (++cacheEntries > MAX_CACHE_ENTRIES) {
        cache = {};
        cacheEntries = 1;
    }
    return (cache[key] = value);
};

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

    // Read before writing: storing on every call slows renders down (#631)
    let className =
        cache[stringifiedCompiled] || remember(stringifiedCompiled, toHash(stringifiedCompiled));

    // The same CSS parses differently as a global, as keyframes and as a scoped rule
    let key = (ctx.g ? 'g' : ctx.k ? 'k' : '') + className;
    let parsed = cache[key];
    if (!parsed) {
        let ast = typeof compiled == 'object' ? compiled : astish(compiled);
        parsed = remember(
            key,
            parse(ctx.k ? { ['@keyframes ' + className]: ast } : ast, ctx.g ? '' : '.' + className)
        );
    }

    // A global styled component replaces the CSS of its previous render: CSS already in the
    // sheet is not written again, so a theme it switches back to would stay overridden
    update(parsed, sheet, ctx.o, ctx.g && ctx.r != parsed && ctx.r);
    if (ctx.g && ctx.r != null) ctx.r = parsed;

    return className;
};
