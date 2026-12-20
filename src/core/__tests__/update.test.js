import { update, extractCss } from '../update';
import { getSheet } from '../get-sheet';

describe('update', () => {
    it('appends CSS to the sheet', () => {
        const t = { data: '' };

        update('css', t);
        expect(t.data).toEqual('css');
    });

    it('does not write CSS twice', () => {
        const t = { data: '' };

        update('css', t);
        update('foo', t);
        update('css', t);

        expect(t.data).toEqual('cssfoo');
    });

    it('extracts and clears the CSS', () => {
        update('filled', getSheet());
        expect(extractCss()).toEqual(' filled');
        expect(extractCss()).toEqual('');
    });

    it('extracts and clears the CSS of a custom target', () => {
        const target = document.createElement('div');
        update('filled', getSheet());
        update('filledbody', getSheet(target));
        expect(extractCss(target)).toEqual(' filledbody');
        expect(extractCss(target)).toEqual('');
    });

    it('prepends CSS, so CSS appended later overrides it', () => {
        extractCss();
        update('end', getSheet());
        update('start', getSheet(), true);
        expect(extractCss()).toEqual('startend');
    });

    it('replaces the given CSS', () => {
        const t = { data: 'html, body { background-color: white; }' };

        update(
            'html, body { background-color: black; }',
            t,
            undefined,
            'html, body { background-color: white; }'
        );

        expect(t.data).toEqual('html, body { background-color: black; }');
    });

    it('writes replacement CSS when the CSS to replace is gone', () => {
        const t = { data: '' };

        update('body{background:black;}', t, undefined, 'body{background:black;}');

        expect(t.data).toEqual('body{background:black;}');
    });

    it('writes `$` patterns literally when replacing CSS', () => {
        const t = { data: 'a{content:"x";}' };

        update('a{content:"$$ $&";}', t, undefined, 'a{content:"x";}');

        expect(t.data).toEqual('a{content:"$$ $&";}');
    });

    it('does not write CSS again that came from the server', () => {
        const t = { data: 'a{}' };

        update('a{}', t);

        expect(t.data).toEqual('a{}');
    });

    it('writes CSS again after extractCss', () => {
        const target = document.createElement('div');
        update('a{}', getSheet(target));
        extractCss(target);

        update('a{}', getSheet(target));

        expect(extractCss(target)).toEqual('a{}');
    });

    it('tracks written CSS for each sheet', () => {
        const first = { data: '' };
        const second = { data: '' };

        update('a{}', first);
        update('a{}', second);

        expect(second.data).toEqual('a{}');
    });

    it('writes CSS again after it was replaced', () => {
        const t = { data: '' };

        update('a{}', t);
        update('b{}', t, undefined, 'a{}');
        update('a{}', t, undefined, 'b{}');

        expect(t.data).toEqual('a{}');
    });

    it('writes CSS that is the end of a longer rule', () => {
        const t = { data: '' };

        update('.card a{color:red;}', t);
        update('a{color:red;}', t);

        expect(t.data).toEqual('.card a{color:red;}a{color:red;}');
    });

    it('replaces whole rules only', () => {
        const t = { data: '.card a{x:1;}a{x:1;}' };

        update('a{x:2;}', t, undefined, 'a{x:1;}');

        expect(t.data).toEqual('.card a{x:1;}a{x:2;}');
    });

    it('replaces CSS that follows leading whitespace', () => {
        const t = { data: ' ' };

        update('a{x:1;}', t);
        update('a{x:2;}', t, undefined, 'a{x:1;}');
        update('a{x:1;}', t, undefined, 'a{x:2;}');

        expect(t.data).toEqual('a{x:1;}');
    });

    it('does not write CSS from the server that follows leading whitespace', () => {
        const t = { data: '\n a{}' };

        update('a{}', t);

        expect(t.data).toEqual('\n a{}');
    });
});
