/**
 * Serialize a style object for the class name cache.
 * @param {Object} data
 * @returns {String}
 */
export let stringify = (data) => {
    if (typeof data == 'object') {
        let out = '';
        for (let p in data) out += p + stringify(data[p]);
        return out;
    } else {
        return data;
    }
};
