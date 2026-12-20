import { toHash } from './to-hash';
import { update } from './update';
import { astish } from './astish';
import { parse } from './parse';

/**
 * In-memory cache.
 */
let cache = {};

/**
 * Stringifies a object structure
 * @param {Object} data
 * @returns {String}
 */
let stringify = (data) => {
    if (typeof data == 'object') {
        let out = '';
        for (let p in data) out += p + stringify(data[p]);
        return out;
    } else {
        return data;
    }
};

/**
 * Generates the className and writes its CSS to the sheet
 * @param {String|Object} compiled
 * @param {Object} sheet StyleSheet target
 * @param {Object} ctx `g` global, `k` keyframes body to wrap, `o` prepend, `r` previous global CSS of a styled component
 * @returns {String}
 */
export let hash = (compiled, sheet, ctx) => {
    // Get a string representation of the object or the value that is called 'compiled'
    let stringifiedCompiled = stringify(compiled);

    // Retrieve the className from cache or hash it in place.
    // Read before writing: storing on every call slows renders down (#631)
    let className =
        cache[stringifiedCompiled] || (cache[stringifiedCompiled] = toHash(stringifiedCompiled));

    // If there's no entry for the current className
    // Parse it
    let parsed =
        cache[className] ||
        (cache[className] = parse(
            // For keyframes
            ctx.k
                ? {
                      ['@keyframes ' + className]:
                          // Build the _ast_-ish structure if needed
                          stringifiedCompiled != compiled ? compiled : astish(compiled)
                  }
                : stringifiedCompiled != compiled
                  ? compiled
                  : astish(compiled),
            ctx.g ? '' : '.' + className
        ));

    // A global styled component replaces the CSS of its previous render: CSS already in the
    // sheet is not written again, so a theme it switches back to would stay overridden
    update(parsed, sheet, ctx.o, ctx.g && ctx.r);
    if (ctx.g && ctx.r != null) ctx.r = parsed;

    // return hash
    return className;
};
