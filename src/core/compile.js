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

            // A vnode can expose props through a getter. Read it once per interpolation.
            let props = tail && tail.props;
            let className = (props && props.className) || (/^go/.test(tail) && tail);

            if (className) {
                tail = '.' + className;
            } else if (tail && typeof tail == 'object') {
                // Skip classless vnodes and serialize plain style objects.
                tail = props ? '' : parse(tail, '');
            } else {
                // Keep numeric zero while omitting false from conditional styles.
                tail = tail === false ? '' : tail;
            }
        }
        return out + next + (tail == null ? '' : tail);
    }, '');
