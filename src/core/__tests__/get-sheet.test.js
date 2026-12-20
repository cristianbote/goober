import { getSheet } from '../get-sheet';

describe('getSheet', () => {
    it('regression', () => {
        const target = getSheet();
        expect(target.nodeType).toEqual(3);
    });

    it('custom target', () => {
        const custom = document.createElement('div');
        const sheet = getSheet(custom);

        expect(sheet.nodeType).toEqual(3);
        expect(sheet.parentElement.nodeType).toEqual(1);
        expect(sheet.parentElement.getAttribute('id')).toEqual('_goober');
    });

    it('reuse sheet', () => {
        const custom = document.createElement('div');
        const sheet = getSheet(custom);
        const second = getSheet(custom);

        expect(sheet === second).toBeTruthy();
    });

    it('applies nonce from window.__nonce__', () => {
        const prevNonce = window.__nonce__;
        window.__nonce__ = 'secure-nonce';
        try {
            // Browsers hide the nonce attribute, so check the property
            expect(getSheet().parentElement.nonce).toEqual('secure-nonce');
        } finally {
            if (prevNonce === undefined) delete window.__nonce__;
            else window.__nonce__ = prevNonce;
        }
    });

    it('keeps the nonce of an existing style element when no nonce is set', () => {
        const target = document.createElement('div');
        const style = document.createElement('style');
        style.id = '_goober';
        style.nonce = 'from-server';
        target.appendChild(style);

        getSheet(target);

        expect(style.nonce).toEqual('from-server');
    });
});
