import { hash } from '../hash';
import { toHash } from '../to-hash';
import { update } from '../update';
import { parse } from '../parse';
import { astish } from '../astish';

vi.mock('../astish', () => ({
    astish: vi.fn().mockReturnValue('astish()')
}));

vi.mock('../parse', () => ({
    parse: vi.fn().mockReturnValue('parse()')
}));

vi.mock('../to-hash', () => ({
    toHash: vi.fn().mockReturnValue('toHash()')
}));

vi.mock('../update', () => ({
    update: vi.fn().mockReturnValue('update()')
}));

vi.mock('../astish', () => ({
    astish: vi.fn().mockReturnValue('astish()')
}));

vi.mock('../parse', () => ({
    parse: vi.fn().mockReturnValue('parse()')
}));

describe('hash', () => {
    beforeEach(() => {
        toHash.mockClear();
        update.mockClear();
        parse.mockClear();
        astish.mockClear();
    });

    it('regression', () => {
        const res = hash('compiled', 'target', {});

        expect(toHash).toBeCalledWith('compiled');
        expect(update).toBeCalledWith('parse()', 'target', undefined, undefined);
        expect(astish).toBeCalledWith('compiled');
        expect(parse).toBeCalledWith('astish()', '.toHash()');

        expect(res).toEqual('toHash()');
    });

    it('regression: cache', () => {
        const res = hash('compiled', 'target', {});

        expect(toHash).not.toBeCalled();
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'target', undefined, undefined);

        expect(res).toEqual('toHash()');
    });

    it('regression: global', () => {
        const res = hash('global', 'target', { g: 1 });

        expect(toHash).toBeCalledWith('global');
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'target', undefined, undefined);

        expect(res).toEqual('toHash()');
    });

    it('regression: global-style-replace', () => {
        const ctx = { g: 1, r: '' };
        hash('global', 'target', ctx);
        const res = hash('global', 'target', ctx);

        expect(toHash).not.toBeCalled();
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toHaveBeenLastCalledWith('parse()', 'target', undefined, 'parse()');

        expect(res).toEqual('toHash()');
    });

    it('does not replace globals outside styled components', () => {
        const ctx = { g: 1 };
        hash('global', 'target', ctx);
        hash('global', 'target', ctx);

        expect(update).toHaveBeenLastCalledWith('parse()', 'target', undefined, undefined);
    });

    it('regression: keyframes', () => {
        const res = hash('keyframes', 'target', { k: 1 });

        expect(toHash).toBeCalledWith('keyframes');
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'target', undefined, undefined);

        expect(res).toEqual('toHash()');
    });

    it('regression: object', () => {
        const className = Math.random() + 'unique';
        toHash.mockReturnValue(className);

        const res = hash({ baz: 1 }, 'target', {});

        expect(toHash).toBeCalledWith('baz1');
        expect(astish).not.toBeCalled();
        expect(parse).toBeCalledWith({ baz: 1 }, '.' + className);
        expect(update).toBeCalledWith('parse()', 'target', undefined, undefined);

        expect(res).toEqual(className);
    });

    it('regression: cache-object', () => {
        const className = Math.random() + 'unique';
        toHash.mockReturnValue(className);

        // Since it's not yet cached
        hash({ cacheObject: 1 }, 'target', {});
        expect(toHash).toBeCalledWith('cacheObject1');
        toHash.mockClear();

        // Different object
        hash({ foo: 2 }, 'target', {});
        expect(toHash).toBeCalledWith('foo2');
        toHash.mockClear();

        // First object should not call .toHash
        hash({ cacheObject: 1 }, 'target', {});
        expect(toHash).not.toBeCalled();
    });
});
