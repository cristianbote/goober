import { hash } from './core/hash';
import { compile } from './core/compile';
import { getSheet } from './core/get-sheet';

/**
 * Returns the class name for the given styles and writes their CSS.
 * `this` can carry `p` props for interpolations, a `target`, and the flags `hash` reads.
 * @param {String|Object|Array|Function} val
 */
export let css = function (val, ...defs) {
    // Sloppy-mode calls get the global object as `this`, ignore it
    let ctx = this && !this.Object ? this : {};
    let _val = val.call ? val(ctx.p) : val;

    return hash(
        _val.unshift
            ? _val.raw
                ? compile(_val, defs, ctx.p)
                : // An array of style objects and functions
                  Object.assign({}, ..._val.map((i) => (i && i.call ? i(ctx.p) : i)))
            : _val,
        getSheet(ctx.target),
        ctx
    );
};

export let glob = css.bind({ g: 1 });

export let keyframes = css.bind({ k: 1 });
