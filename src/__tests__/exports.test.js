import * as lib from 'goober';

describe('module', () => {
    it('exports exactly the public API', () => {
        expect(Object.keys(lib).sort()).toEqual([
            'css',
            'extractCss',
            'glob',
            'keyframes',
            'setup',
            'styled'
        ]);
    });
});
