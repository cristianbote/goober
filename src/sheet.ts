/** Where CSS is written: the text node of a `<style>` element, or a server-side collector */
export interface Sheet {
    data: string;
}

export type Target = Element | ShadowRoot | Sheet;

// The CSS collected on a server, when no target is given
const serverSheet: Sheet = { data: '' };

/**
 * Returns the sheet of a target: the target itself if it is a collector, otherwise the text
 * of its `<style id="_goober">` element, created on first use. Without a DOM, the server's
 * collector.
 */
export const getSheet = (target?: Target): Sheet => {
    if (target && (target as Sheet).data != null) return target as Sheet;

    // Some servers define `window` without `document`, or shim `document` without `window`
    if (typeof window != 'object' || typeof document != 'object') return serverSheet;

    const parent = (target as Element | ShadowRoot | undefined) || document.head;
    // An existing element may come from the server, with its CSS
    const style =
        parent.querySelector('#_goober') ||
        parent.appendChild(
            Object.assign(document.createElement('style'), {
                id: '_goober',
                nonce: (window as { __nonce__?: string }).__nonce__ || ''
            })
        );
    return (style.firstChild as Text | null) || style.appendChild(new Text());
};
