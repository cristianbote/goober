/**
 * Transforms the input into a className.
 * The multiplication constant 101 is selected to be a prime,
 * as is the initial value of 11.
 * The intermediate and final results are truncated into 32-bit
 * unsigned integers.
 * @param {String} str
 * @returns {String}
 */
function toHash(str) {
    let out = 11;
    for (let i = 0; i < str.length; i++) {
        out = (101 * out + str.charCodeAt(i)) >>> 0;
    }
    return 'go' + out;
}

export { toHash };
