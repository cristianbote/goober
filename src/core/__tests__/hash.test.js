import { hash } from '../hash';
import { toHash } from '../to-hash';
import { update } from '../update';
import { parse } from '../parse';
import { astish } from '../astish';
import { getSheet } from '../get-sheet';

jest.mock('../astish', () => ({
    astish: jest.fn().mockReturnValue('astish()')
}));

jest.mock('../parse', () => ({
    parse: jest.fn().mockReturnValue('parse()')
}));

jest.mock('../to-hash', () => ({
    toHash: jest.fn().mockReturnValue('toHash()')
}));

jest.mock('../get-sheet', () => ({
    getSheet: jest.fn((target) => 'sheet of ' + target)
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
        getSheet.mockClear();
    });

    it('regression', () => {
        const res = hash('compiled', { target: 'target' });

        expect(toHash).toBeCalledWith('compiled');
        expect(update).toBeCalledWith('parse()', 'sheet of target', undefined, undefined);
        expect(astish).toBeCalledWith('compiled');
        expect(parse).toBeCalledWith('astish()', '.toHash()');

        expect(res).toEqual('toHash()');
    });

    it('regression: cache', () => {
        const res = hash('compiled', { target: 'target' });

        expect(toHash).not.toBeCalled();
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'sheet of target', undefined, undefined);

        expect(res).toEqual('toHash()');
    });

    it('regression: global', () => {
        const res = hash('global', { target: 'target', g: true });

        expect(toHash).toBeCalledWith('global');
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'sheet of target', undefined, undefined);

        expect(res).toEqual('toHash()');
    });

    it('regression: global-style-replace', () => {
        const res = hash('global', { target: 'target', g: true });

        expect(toHash).not.toBeCalled();
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'sheet of target', undefined, 'parse()');

        expect(res).toEqual('toHash()');
    });

    it('regression: keyframes', () => {
        const res = hash('keyframes', { target: 'target', k: 1 });

        expect(toHash).toBeCalledWith('keyframes');
        expect(astish).not.toBeCalled();
        expect(parse).not.toBeCalled();
        expect(update).toBeCalledWith('parse()', 'sheet of target', undefined, undefined);

        expect(res).toEqual('toHash()');
    });

    it('regression: object', () => {
        const className = Math.random() + 'unique';
        toHash.mockReturnValue(className);

        const res = hash({ baz: 1 }, { target: 'target' });

        expect(toHash).toBeCalledWith('baz1');
        expect(astish).not.toBeCalled();
        expect(parse).toBeCalledWith({ baz: 1 }, '.' + className);
        expect(update).toBeCalledWith('parse()', 'sheet of target', undefined, undefined);

        expect(res).toEqual(className);
    });

    it('regression: cache-object', () => {
        const className = Math.random() + 'unique';
        toHash.mockReturnValue(className);

        // Since it's not yet cached
        hash({ cacheObject: 1 }, { target: 'target' });
        expect(toHash).toBeCalledWith('cacheObject1');
        toHash.mockClear();

        // Different object
        hash({ foo: 2 }, { target: 'target' });
        expect(toHash).toBeCalledWith('foo2');
        toHash.mockClear();

        // First object should not call .toHash
        hash({ cacheObject: 1 }, { target: 'target' });
        expect(toHash).not.toBeCalled();
    });

    it('passes the append flag and looks the sheet up for cached styles too', () => {
        hash('append', { target: 'one', o: true });
        hash('append', { target: 'two' });

        expect(getSheet.mock.calls).toEqual([['one'], ['two']]);
        expect(update.mock.calls).toEqual([
            ['parse()', 'sheet of one', true, undefined],
            ['parse()', 'sheet of two', undefined, undefined]
        ]);
    });
});
