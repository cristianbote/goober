/**
 * Turns a style object into CSS, scoping its rules to `selector`
 * @param {Object} obj
 * @param {String} selector
 */
export let parse: ((obj, selector) => string) & {
    /** The prefixer from setup() */
    p?: (key: string, val: any) => string;
} = (obj, selector) => {
    let outer = '';
    let blocks = '';
    let current = '';

    for (let key in obj) {
        let val = obj[key];

        if (key[0] == '@') {
            if (key[1] == 'i') {
                // `@import` must come before any rule
                outer = key + ' ' + val + ';';
            } else if (key[1] == 'f') {
                // `@font-face` wraps its declarations the way a selector would
                blocks += parse(val, key);
            } else {
                // Keyframe selectors are not scoped
                blocks += key + '{' + parse(val, key[1] == 'k' ? '' : selector) + '}';
            }
        } else if (typeof val == 'object') {
            blocks += parse(
                val,
                selector
                    ? // Scope each child selector against each nonempty parent match.
                      selector.replace(/(?:[^,(]|\([^)]*\))+/g, (parent) =>
                          key.replace(/(?:[^,(]|\([^)]*\))+/g, (child) =>
                              /&/.test(child) ? child.replace(/&/g, parent) : parent + ' ' + child
                          )
                      )
                    : key
            );
        } else if (val != undefined) {
            // camelCase to kebab-case, except custom properties
            key = key[1] == '-' ? key : key.replace(/[A-Z]/g, '-$&').toLowerCase();
            current += parse.p ? parse.p(key, val) : key + ':' + val + ';';
        }
    }

    return outer + (selector && current ? selector + '{' + current + '}' : current) + blocks;
};
