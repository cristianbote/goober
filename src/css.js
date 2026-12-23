import { hash } from './core/hash';
import { compile } from './core/compile';
import { getSheet } from './core/get-sheet';

/**
 * css entry
 * @param {String|Object|Function} val
 */
let css = function (val) {
    // Sloppy-mode calls get the global object as `this`, ignore it
    let ctx = this && !this.Object ? this : {};
    val = val.call ? val(ctx.p) : val;

    return hash(
        val.unshift
            ? val.raw
                ? // Pass the original tag arguments, including the strings at index 0.
                  val.reduce(compile(ctx.p, arguments), '')
                : // Regular arrays
                  Object.assign({}, ...val.map((i) => (i && i.call ? i(ctx.p) : i)))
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
