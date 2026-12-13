import { hash } from '../hash';
import { toHash } from '../to-hash';
import { update } from '../update';
import { parse } from '../parse';
import { astish } from '../astish';

jest.mock('../astish', () => ({
    astish: jest.fn().mockReturnValue('astish()')
}));

jest.mock('../parse', () => ({
    parse: jest.fn().mockReturnValue('parse()')
}));

jest.mock('../to-hash', () => ({
    toHash: jest.fn().mockReturnValue('toHash()')
}));

jest.mock('../update', () => ({
    update: jest.fn().mockReturnValue('update()')
}));

jest.mock('../astish', () => ({
    astish: jest.fn().mockReturnValue('astish()')
}));

jest.mock('../parse', () => ({
    parse: jest.fn().mockReturnValue('parse()')
}));

describe('hash', () => {
    beforeEach(() => {
        toHash.mockClear();
        update.mockClear();
        parse.mockClear();
        astish.mockClear();
    });

    it('regression', () => {
        const res = hash('compiled', 'target');

        expect(toHash).toBeCalledWith('compiled');
        expect(update).toBeCalledWith('parse()', 'target', undefined, undefined);
        expect(astish).toBeCalledWith('compiled');
        expect(parse).toBeCalledWith('astish()', '.toHash()');

        expect(res).toEqual('toHash()');
    });

    it('regression: cache', () => {
        const res = hash('compiled', 'target');

        expect(toHash).not.toBeCalled();
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'target', undefined, undefined);

        expect(res).toEqual('toHash()');
    });

    it('passes the global flag for both new and cached styles', () => {
        toHash.mockReturnValueOnce('globalClass');
        hash('global', 'target', true);

        expect(toHash).toBeCalledWith('global');
        expect(parse).toBeCalledWith('astish()', '');
        expect(update).toBeCalledWith('parse()', 'target', true, undefined);

        expect(hash('global', 'target', true)).toEqual('globalClass');
        expect(toHash).toHaveBeenCalledTimes(1);
        expect(parse).toHaveBeenCalledTimes(1);
        expect(update).toHaveBeenCalledTimes(2);
        expect(update).toHaveBeenLastCalledWith('parse()', 'target', true, undefined);
    });

    it('keeps the class name for an empty SVG group across global updates', () => {
        const style = { g: {} };
        const className = hash(style, 'target');
        hash({ body: { margin: 0 } }, 'target', true);
        expect(hash(style, 'target')).toEqual(className);
    });

    it('passes the insertion flag separately from the global flag', () => {
        hash('color:red;', 'target', undefined, true);
        expect(update).toBeCalledWith('parse()', 'target', undefined, true);
    });

    it('regression: keyframes', () => {
        const res = hash('keyframes', 'target', undefined, undefined, 1);

        expect(toHash).toBeCalledWith('keyframes');
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'target', undefined, undefined);

        expect(res).toEqual('toHash()');
    });

    it('regression: object', () => {
        const className = Math.random() + 'unique';
        toHash.mockReturnValue(className);

        const res = hash({ baz: 1 }, 'target');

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
        hash({ cacheObject: 1 }, 'target');
        expect(toHash).toBeCalledWith('cacheObject1');
        toHash.mockClear();

        // Different object
        hash({ foo: 2 }, 'target');
        expect(toHash).toBeCalledWith('foo2');
        toHash.mockClear();

        // First object should not call .toHash
        hash({ cacheObject: 1 }, 'target');
        expect(toHash).not.toBeCalled();
    });
});
