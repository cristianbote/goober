import { parse } from './parse';

/**
 * Can parse a compiled string, from a tagged template
 * @param {String} value
 * @param {Object} [props]
 */
export let compile = (str, defs, data) =>
    str.reduce((out, next, i) => {
        let tail = defs[i];

        if (tail && tail.call) {
            tail = tail(data);

            // Prefer a vnode's class before testing the value itself for the goober prefix.
            let className = tail && tail.props && tail.props.className;
            if (className) {
                tail = '.' + className;
            } else if (/^go/.test(tail)) {
                tail = '.' + tail;
            } else if (typeof tail == 'object' && tail) {
                // Skip classless vnodes and serialize plain style objects.
                tail = tail.props ? '' : parse(tail, '');
            } else {
                // A conditional interpolation can return false. Keep numeric zero.
                tail = tail === false ? '' : tail;
            }
        }
        return out + next + (tail == null ? '' : tail);
    }, '');
