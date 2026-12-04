/**
 * Convert a css style string into a object
 * @param {String} val
 * @returns {Object}
 */
export let astish = (val) => {
    const newRule = /([^\s:;{}]+) ?:?([^;{]+);|([^;{}]*){|}/g;
    let tree = [{}];

    val.replace(/\/\*[^]*?\*\/|  +/g, '').replace(newRule, (match, prop, value, selector) => {
        let text = selector || value;
        if (text) {
            text = text.replace(/\n+/g, ' ').trim();
            if (prop) {
                tree[0][prop] = text;
            } else {
                tree.unshift((tree[0][text] = tree[0][text] || {}));
            }
        } else {
            // A closing brace returns to the parent block.
            tree.shift();
        }
    });

    return tree[0];
};
