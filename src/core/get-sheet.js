/**
 * Returns and clears the CSS for this sheet.
 * @param {Object} [target]
 * @returns {String}
 */
export let extractCss = (target) => {
    let sheet = getSheet(target);
    let out = sheet.data;
    sheet.data = '';
    return out;
};

let ssr = {
    data: ''
};

/**
 * Returns the text node or server-side collector that receives generated CSS.
 * @param {Object} [target]
 * @returns {Text|{data: string}}
 */
export let getSheet = (target) => {
    if (typeof window == 'object' && typeof document == 'object') {
        // A target can be a regular element or a shadow root.
        let element = target && target.querySelector('#_goober');
        if (!target) element = window._goober;

        if (!element) {
            element = document.createElement('style');
            element.id = '_goober';
        }

        if (!element.firstChild) element.textContent = ' ';
        element.nonce = window.__nonce__;
        if (!element.parentNode) (target || document.head).appendChild(element);
        return element.firstChild;
    }

    return target || ssr;
};
