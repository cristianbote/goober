import { parse } from './parse';

/**
 * Can parse a compiled string, from a tagged template
 * @param {String} value
 * @param {Object} [props]
 */
export let compile = (str, defs, data) =>
    str.reduce((out, next, i) => {
        let tail = defs[i];

        // If this is a function we need to:
        if (tail && tail.call) {
            // 1. Call it with `data`
            let res = tail(data);

            if (res && typeof res == 'object') {
                // If `res` is an object, it's either a vnode or a style object
                tail = res.props
                    ? res.props.className
                        ? '.' + res.props.className
                        : ''
                    : parse(res, '');
            } else {
                tail = /^go/.test(res) ? '.' + res : res === false ? '' : res;
            }
        }
        return out + next + (tail == null ? '' : tail);
    }, '');
