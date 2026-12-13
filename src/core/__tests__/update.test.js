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
        const bkp = global.self;
        delete global.self;
        update('filled', getSheet());
        expect(extractCss()).toEqual('filled');
        expect(extractCss()).toEqual('');
        global.self = bkp;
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
        update('start', getSheet(), false, true);
        expect(extractCss()).toEqual('startend');
    });

    it('replaces the previous global style without disturbing local rules', () => {
        const t = { data: '' };
        update('body{color:red;}', t, true);
        update('.local{color:blue;}', t);
        update('body{color:black;}', t, true);
        expect(t.data).toEqual('body{color:black;}.local{color:blue;}');
    });

    it('regression: global style after the sheet was extracted', () => {
        const sheet = getSheet();
        update('body{background:black;}', sheet, true);
        extractCss();
        update('body{background:black;}', sheet, true);
        expect(extractCss()).toEqual('body{background:black;}');
    });

    it('reads the sheet once per insertion and skips duplicate writes', () => {
        let data = 'a{}';
        const get = jest.fn(() => data);
        const set = jest.fn((css) => {
            data = css;
        });
        const sheet = Object.defineProperty({}, 'data', { get, set });

        update('b{}', sheet);
        update('b{}', sheet);

        expect(data).toEqual('a{}b{}');
        expect(get).toHaveBeenCalledTimes(2);
        expect(set).toHaveBeenCalledTimes(1);
    });
});
