let ssr = {
    data: ''
};

// The globals this reads: the style element by its id, and a page's nonce
declare let window: Window & { _goober?: HTMLStyleElement; __nonce__?: string };

/**
 * Returns the text node that receives generated CSS, or on the server the collector.
 * @param {Element|ShadowRoot|{data: string}} [target]
 * @returns {Text|{data: string}}
 */
export let getSheet = (target) => {
    if (typeof window == 'object' && typeof document == 'object') {
        // Browsers expose elements with an id as properties of `window`
        let element = target ? target.querySelector('#_goober') : window._goober;

        if (!element) {
            element = document.createElement('style');
            element.id = '_goober';
        }

        if (!element.firstChild) element.appendChild(document.createTextNode(''));
        // A server-rendered nonce stays when the page sets none
        if (window.__nonce__) element.nonce = window.__nonce__;
        if (!element.parentNode) (target || document.head).appendChild(element);
        return element.firstChild;
    }

    return target || ssr;
};
