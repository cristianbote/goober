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
        let element =
            (target || document).querySelector('#_goober') || document.createElement('style');

        element.nonce = window.__nonce__;
        if (!element.firstChild) element.textContent = ' ';
        if (!element.parentNode) {
            element.id = '_goober';
            (target || document.head).appendChild(element);
        }
        return element.firstChild;
    }

    return target || ssr;
};
