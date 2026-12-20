import { css, glob, keyframes } from '../css';
import { hash } from '../core/hash';
import { compile } from '../core/compile';
import { getSheet } from '../core/get-sheet';

vi.mock('../core/hash', () => ({
    hash: vi.fn().mockReturnValue('hash()')
}));

vi.mock('../core/compile', () => ({
    compile: vi.fn().mockReturnValue('compile()')
}));

vi.mock('../core/get-sheet', () => ({
    getSheet: vi.fn().mockReturnValue('getSheet()')
}));

describe('css', () => {
    beforeEach(() => {
        hash.mockClear();
        compile.mockClear();
        getSheet.mockClear();
    });

    it('type', () => {
        expect(typeof css).toEqual('function');
    });

    it('args: tagged', () => {
        const out = css`base${1}`;

        expect(compile).toBeCalledWith(['base', ''], [1], undefined);
        expect(getSheet).toBeCalled();
        expect(hash).toBeCalledWith('compile()', 'getSheet()', expect.anything());
        expect(out).toEqual('hash()');
    });

    it('args: object', () => {
        const out = css({ foo: 1 });

        expect(hash).toBeCalledWith({ foo: 1 }, 'getSheet()', expect.anything());
        expect(compile).not.toBeCalled();
        expect(getSheet).toBeCalled();
        expect(out).toEqual('hash()');
    });

    it('args: array', () => {
        const propsBased = vi.fn().mockReturnValue({
            backgroundColor: 'gold'
        });
        const payload = [{ foo: 1 }, { baz: 2 }, { opacity: 0, color: 'red' }, propsBased];
        const out = css(payload);

        expect(propsBased).toHaveBeenCalled();
        expect(hash).toBeCalledWith(
            { foo: 1, baz: 2, opacity: 0, color: 'red', backgroundColor: 'gold' },
            'getSheet()',
            expect.anything()
        );
        expect(compile).not.toBeCalled();
        expect(getSheet).toBeCalled();
        expect(out).toEqual('hash()');
    });

    it('args: function', () => {
        const incoming = { foo: 'foo' };
        const out = css.call({ p: incoming }, (props) => ({ foo: props.foo }));

        expect(hash).toBeCalledWith(incoming, 'getSheet()', { p: incoming });
        expect(compile).not.toBeCalled();
        expect(getSheet).toBeCalled();
        expect(out).toEqual('hash()');
    });

    it('bind', () => {
        const target = '';
        const p = {};
        const g = true;
        const ctx = { target, p, g };
        const out = css.bind(ctx)`foo: 1`;

        expect(hash).toBeCalledWith('compile()', 'getSheet()', ctx);
        expect(compile).toBeCalledWith(['foo: 1'], [], p);
        expect(getSheet).toBeCalledWith(target);
        expect(out).toEqual('hash()');
    });
});

describe('glob', () => {
    it('type', () => {
        expect(typeof glob).toEqual('function');
    });

    it('args: g', () => {
        glob`a:b`;
        expect(hash).toBeCalledWith('compile()', 'getSheet()', { g: 1 });
    });
});

describe('keyframes', () => {
    it('type', () => {
        expect(typeof keyframes).toEqual('function');
    });

    it('args: k', () => {
        keyframes`a:b`;
        expect(hash).toBeCalledWith('compile()', 'getSheet()', { k: 1 });
    });
});
