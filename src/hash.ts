/**
 * Hashes a string into a class name: `go` and a 32-bit multiplicative hash.
 *
 * Integer math in a plain loop: float math or `[...text].reduce` is several times slower, and
 * this runs for every definition and every new style.
 */
export const hash = (text: string): string => {
    let value = 0;
    for (let i = 0; i < text.length; i++) {
        value = (Math.imul(value, 999) + text.charCodeAt(i)) | 0;
    }
    return 'go' + (value >>> 0);
};
