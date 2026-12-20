import { update, extractCss } from '../update';
import { getSheet } from '../get-sheet';

describe('update', () => {
    it('regression', () => {
        const t = { data: '' };

        update('css', t);
        expect(t.data).toEqual('css');
    });

    it('regression: duplicate', () => {
        const t = { data: '' };

        update('css', t);
        update('foo', t);
        update('css', t);

        expect(t.data).toEqual('cssfoo');
    });

    it('regression: extract and flush', () => {
        update('filled', getSheet());
        expect(extractCss()).toEqual(' filled');
        expect(extractCss()).toEqual('');
    });

    it('regression: extract and flush without DOM', () => {
        const bkp = globalThis.self;
        delete globalThis.self;
        update('filled', getSheet());
        expect(extractCss()).toEqual('filled');
        expect(extractCss()).toEqual('');
        globalThis.self = bkp;
    });

    it('regression: extract and flush from custom target', () => {
        const target = document.createElement('div');
        update('filled', getSheet());
        update('filledbody', getSheet(target));
        expect(extractCss(target)).toEqual(' filledbody');
        expect(extractCss(target)).toEqual('');
    });

    it('regression: append or prepend', () => {
        extractCss();
        update('end', getSheet());
        update('start', getSheet(), true);
        expect(extractCss()).toEqual('startend');
    });

    it('regression: global style replacement', () => {
        const t = { data: 'html, body { background-color: white; }' };

        update(
            'html, body { background-color: black; }',
            t,
            undefined,
            'html, body { background-color: white; }'
        );

        expect(t.data).toEqual('html, body { background-color: black; }');
    });

    it('regression: global style after the sheet was extracted', () => {
        const t = { data: '' };

        update('body{background:black;}', t, undefined, 'body{background:black;}');

        expect(t.data).toEqual('body{background:black;}');
    });
});

describe('update: replacing CSS', () => {
    it('writes `$` patterns literally', () => {
        const t = { data: 'a{content:"x";}' };

        update('a{content:"$$ $&";}', t, undefined, 'a{content:"x";}');

        expect(t.data).toEqual('a{content:"$$ $&";}');
    });
});

describe('update: CSS a sheet already has', () => {
    it('is not written twice', () => {
        const t = { data: '' };

        update('a{}', t);
        update('a{}', t);

        expect(t.data).toEqual('a{}');
    });

    it('is not written again when it came from the server', () => {
        const t = { data: 'a{}' };

        update('a{}', t);

        expect(t.data).toEqual('a{}');
    });

    it('is written again after extractCss', () => {
        const target = document.createElement('div');
        update('a{}', getSheet(target));
        extractCss(target);

        update('a{}', getSheet(target));

        expect(extractCss(target)).toEqual('a{}');
    });

    it('is tracked for each sheet', () => {
        const first = { data: '' };
        const second = { data: '' };

        update('a{}', first);
        update('a{}', second);

        expect(second.data).toEqual('a{}');
    });

    it('is written again after it was replaced', () => {
        const t = { data: '' };

        update('a{}', t);
        update('b{}', t, undefined, 'a{}');
        update('a{}', t, undefined, 'b{}');

        expect(t.data).toEqual('a{}');
    });
});
