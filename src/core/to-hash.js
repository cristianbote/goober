/**
 * Hashes a string into a class name: a 32-bit multiplicative hash with the primes 101 and 11
 */
export let toHash = (str) => {
    let i = 0,
        out = 11;
    while (i < str.length) out = (101 * out + str.charCodeAt(i++)) >>> 0;
    return 'go' + out;
};
