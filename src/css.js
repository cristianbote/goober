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
    let _val = val.call ? val(ctx.p) : val;

    return hash(
        _val.unshift
            ? _val.raw
                ? // Tagged templates
                  _val.reduce(compile.bind(null, ctx.p, defs), '')
                : // Regular arrays
                  Object.assign({}, ..._val.map((i) => (i && i.call ? i(ctx.p) : i)))
            : _val,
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
