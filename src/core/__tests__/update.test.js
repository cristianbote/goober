import { extractCss } from '../update';
import { getSheet } from '../get-sheet';
import { hash } from '../hash';

describe('update', () => {
    it('regression', () => {
        const t = { data: '' };
        const name = hash({ color: 'red' }, t);
        expect(t.data).toEqual('.' + name + '{color:red;}');
    });

    it('regression: duplicate', () => {
        const t = { data: '' };
        const red = hash({ color: 'red' }, t);
        const blue = hash({ color: 'blue' }, t);
        // A duplicate must leave the sheet untouched, even if the result would be identical.
        Object.freeze(t);
        hash({ color: 'red' }, t);
        expect(t.data).toEqual('.' + red + '{color:red;}.' + blue + '{color:blue;}');
    });

    it('regression: extract and flush', () => {
        hash({ body: { color: 'red' } }, getSheet(), true);
        expect(extractCss()).toEqual(' body{color:red;}');
        expect(extractCss()).toEqual('');
    });

    it('regression: extract and flush without DOM', () => {
        const bkp = global.self;
        delete global.self;
        try {
            hash({ body: { color: 'red' } }, getSheet(), true);
            expect(extractCss()).toEqual('body{color:red;}');
            expect(extractCss()).toEqual('');
        } finally {
            global.self = bkp;
        }
    });

    it('regression: extract and flush from custom target', () => {
        const target = document.createElement('div');
        hash({ body: { color: 'red' } }, getSheet(), true);
        hash({ body: { color: 'blue' } }, getSheet(target), true);
        expect(extractCss(target)).toEqual(' body{color:blue;}');
        expect(extractCss(target)).toEqual('');
        expect(extractCss()).toEqual('body{color:red;}');
    });

    it('regression: append or prepend', () => {
        const t = { data: '' };
        const end = hash({ color: 'red' }, t);
        const start = hash({ color: 'blue' }, t, false, true);
        expect(t.data).toEqual('.' + start + '{color:blue;}.' + end + '{color:red;}');
    });

    it('regression: global style replacement', () => {
        const t = { data: '' };
        hash({ body: { backgroundColor: 'white' } }, t, true);
        hash({ body: { backgroundColor: 'black' } }, t, true);
        expect(t.data).toEqual('body{background-color:black;}');
    });

    it('regression: global style replacement keeps dollar sequences literal', () => {
        const t = { data: 'a{color:black;}' };
        const content = '"$$ $& $` $\'"';

        hash({ body: { color: 'red' } }, t, true);
        t.data += 'b{color:blue;}';
        hash({ body: { content } }, t, true);

        expect(t.data).toEqual('a{color:black;}body{content:' + content + ';}b{color:blue;}');
    });

    it('regression: global style after the sheet was extracted', () => {
        const styles = { body: { background: 'black' } };
        hash(styles, getSheet(), true);
        expect(extractCss()).toEqual('body{background:black;}');
        hash(styles, getSheet(), true);
        expect(extractCss()).toEqual('body{background:black;}');
    });
});
