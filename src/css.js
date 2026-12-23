import { hash } from './core/hash';
import { compile } from './core/compile';
import { getSheet } from './core/get-sheet';

/**
 * css entry
 * @param {String|Object|Function} val
 */
let css = function (val, ...defs) {
    // Sloppy-mode calls get the global object as `this`, ignore it
    let ctx = this && !this.Object ? this : {};
    val = typeof val == 'function' ? val(ctx.p) : val;

    return hash(
        val.unshift
            ? val.raw
                ? // Tagged templates
                  compile(val, defs, ctx.p)
                : // Regular arrays
                  Object.assign({}, ...val.map((i) => (typeof i == 'function' ? i(ctx.p) : i)))
            : val,
        getSheet(ctx.target),
        ctx.g,
        ctx.o,
        ctx.k
    );
};

/**
 * CSS Global function to declare global styles
 * @type {Function}
 */
let glob = css.bind({ g: 1 });

/**
 * `keyframes` function for defining animations
 * @type {Function}
 */
let keyframes = css.bind({ k: 1 });

export { css, glob, keyframes };
