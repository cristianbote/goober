import { parse } from './parse';

/**
 * Joins a tagged template's strings and interpolations, calling functions with `data`
 */
export let compile = (str, defs, data) =>
    str.reduce((out, next, i) => {
        let tail = defs[i];

        // A styled component stands for its class, without being rendered
        if (tail && tail.selector) {
            tail = tail.selector;
        } else if (tail && tail.call) {
            let res = tail(data);
            // A rendered element, or a class name from css()
            let className =
                (res && res.props && res.props.className) || (/^go\d+$/.test(res) && res);

            if (className) {
                tail = '.' + className;
            } else if (res && typeof res == 'object') {
                // An element without a class adds nothing. Other objects are styles.
                tail = res.props ? '' : parse(res, '');
            } else {
                // `false` from `condition && value` adds nothing
                tail = res === false ? '' : res;
            }
        }
        return out + next + (tail == null ? '' : tail);
    }, '');
