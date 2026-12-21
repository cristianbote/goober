/**
 * Where CSS goes in the browser: a <style id={STYLE_ID}> element, created on first use.
 */
import { css, glob, styled, setup, extractCss } from 'goober';
import { STYLE_ID } from './util.js';

const sheet = () => document.head.querySelector('#' + STYLE_ID);

describe('default sheet', () => {
    beforeEach(() => extractCss());

    it('is a <style> element in <head> holding the CSS', () => {
        const cls = css({ color: 'red' });

        const style = sheet();
        expect(style.tagName).toBe('STYLE');
        expect(style.textContent).toContain(`.${cls}{color:red;}`);
        expect(document.querySelectorAll('#' + STYLE_ID)).toHaveLength(1);
    });

    it('is reused', () => {
        css({ color: 'red' });
        const first = sheet();
        css({ color: 'blue' });

        expect(sheet()).toBe(first);
    });

    it('extractCss returns the CSS and clears the sheet', () => {
        const cls = css({ color: 'olive' });

        expect(extractCss()).toContain(`.${cls}{color:olive;}`);
        expect(extractCss()).toBe('');
        expect(sheet().textContent).toBe('');
    });

    it('writes CSS again after extractCss', () => {
        const cls = css({ color: 'sienna' });
        extractCss();

        expect(css({ color: 'sienna' })).toBe(cls);
        expect(extractCss()).toBe(`.${cls}{color:sienna;}`);
    });
});

describe('targets', () => {
    beforeEach(() => {
        setup((tag, props) => props.className);
        extractCss();
    });

    it('writes into a target bound to css, and not the default sheet', () => {
        const target = document.createElement('div');
        const cls = css.bind({ target })({ color: 'olive' });

        const style = target.querySelector('#' + STYLE_ID);
        expect(style.tagName).toBe('STYLE');
        expect(style.textContent).toBe(`.${cls}{color:olive;}`);
        expect(extractCss()).not.toContain('olive');
        expect(extractCss(target)).toBe(`.${cls}{color:olive;}`);
        expect(extractCss(target)).toBe('');
    });

    it('writes into a target bound to styled', () => {
        const target = document.createElement('div');
        styled.bind({ target })('div')`color: navy;`({});

        expect(target.textContent).toContain('{color:navy;}');
        expect(extractCss()).not.toContain('navy');
    });

    it('reuses the style element of a target', () => {
        const target = document.createElement('div');
        const bound = css.bind({ target });
        bound({ color: 'red' });
        bound({ color: 'blue' });

        expect(target.querySelectorAll('style')).toHaveLength(1);
    });

    it('keeps the CSS of each target apart', () => {
        const a = document.createElement('div');
        const b = document.createElement('div');

        css.bind({ target: a })({ color: 'red' });
        css.bind({ target: b })({ color: 'red' });

        expect(extractCss(a)).toContain('{color:red;}');
        expect(extractCss(b)).toContain('{color:red;}');
    });

    it('styles elements in a shadow root', () => {
        const host = document.createElement('div');
        document.body.append(host);
        const shadow = host.attachShadow({ mode: 'open' });
        const el = document.createElement('p');
        shadow.append(el);

        el.className = css.bind({ target: shadow })({ color: 'rgb(9, 8, 7)' });

        expect(getComputedStyle(el).color).toBe('rgb(9, 8, 7)');
        expect(document.head.textContent).not.toContain('rgb(9, 8, 7)');
        host.remove();
    });
});

describe('hydration', () => {
    let style;

    const serverStyle = (text, parent = document.head) => {
        sheet()?.remove();
        style = document.createElement('style');
        style.id = STYLE_ID;
        if (text != null) style.textContent = text;
        parent.append(style);
        return style;
    };

    beforeEach(() => {
        sheet()?.remove();
    });

    afterEach(() => {
        style.remove();
        extractCss();
    });

    it('adopts a style element rendered by the server', () => {
        serverStyle('');
        css({ color: 'red' });

        expect(sheet()).toBe(style);
        expect(style.textContent).toContain('{color:red;}');
    });

    it('adopts an empty style element', () => {
        serverStyle(null);
        const cls = css({ color: 'red' });

        expect(style.textContent).toBe(`.${cls}{color:red;}`);
    });

    it('adopts a style element inside a target', () => {
        const target = document.createElement('div');
        const own = serverStyle('', target);
        css.bind({ target })({ color: 'red' });

        expect(target.querySelectorAll('style')).toHaveLength(1);
        expect(own.textContent).toContain('{color:red;}');
    });

    it('does not write CSS again that came from the server', () => {
        glob({ a: { x: 1 } });
        const server = extractCss();
        serverStyle(server);

        glob({ a: { x: 1 } });
        glob({ b: { x: 1 } });

        expect(style.textContent).toBe('a{x:1;}b{x:1;}');
    });

    it('does not write CSS again that came from the server after leading whitespace', () => {
        serverStyle('\n a{x:1;}');
        glob({ a: { x: 1 } });

        expect(style.textContent).toBe('\n a{x:1;}');
    });
});

describe('nonce', () => {
    afterEach(() => {
        delete window.__nonce__;
        sheet()?.remove();
    });

    it('sets window.__nonce__ on the style element', () => {
        window.__nonce__ = 'secure-nonce';
        sheet()?.remove();
        css({ color: 'red' });

        // Browsers hide the nonce attribute, so check the property
        expect(sheet().nonce).toBe('secure-nonce');
    });

    it('keeps the nonce of an existing style element when none is set', () => {
        const target = document.createElement('div');
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.nonce = 'from-server';
        target.append(style);

        css.bind({ target })({ color: 'red' });

        expect(style.nonce).toBe('from-server');
    });
});
