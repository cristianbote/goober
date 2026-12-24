import { update, extractCss } from '../update';
import { getSheet } from '../get-sheet';

describe('update', () => {
    it('regression', () => {
        const t = { data: '' };

        update(undefined, t, undefined, 'css');
        expect(t.data).toEqual('css');
    });

    it('regression: duplicate', () => {
        const t = { data: '' };

        update(undefined, t, undefined, 'css');
        update(undefined, t, undefined, 'foo');
        update(undefined, t, undefined, 'css');

        expect(t.data).toEqual('cssfoo');
    });

    it('regression: extract and flush', () => {
        update(undefined, getSheet(), undefined, 'filled');
        expect(extractCss()).toEqual(' filled');
        expect(extractCss()).toEqual('');
    });

    it('regression: extract and flush without DOM', () => {
        const bkp = global.self;
        delete global.self;
        update(undefined, getSheet(), undefined, 'filled');
        expect(extractCss()).toEqual('filled');
        expect(extractCss()).toEqual('');
        global.self = bkp;
    });

    it('regression: extract and flush from custom target', () => {
        const target = document.createElement('div');
        update(undefined, getSheet(), undefined, 'filled');
        update(undefined, getSheet(target), undefined, 'filledbody');
        expect(extractCss(target)).toEqual(' filledbody');
        expect(extractCss(target)).toEqual('');
    });

    it('regression: append or prepend', () => {
        extractCss();
        update(undefined, getSheet(), undefined, 'end');
        update(true, getSheet(), undefined, 'start');
        expect(extractCss()).toEqual('startend');
    });

    it('regression: global style replacement', () => {
        const t = { data: 'html, body { background-color: white; }' };

        update(
            undefined,
            t,
            'html, body { background-color: white; }',
            'html, body { background-color: black; }'
        );

        expect(t.data).toEqual('html, body { background-color: black; }');
    });

    it('regression: global style after the sheet was extracted', () => {
        const t = { data: '' };

        update(undefined, t, 'body{background:black;}', 'body{background:black;}');

        expect(t.data).toEqual('body{background:black;}');
    });
});
