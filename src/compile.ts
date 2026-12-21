import type { Prefixer } from './settings';

// Comments and runs of whitespace each become one space
const WHITESPACE = /(\s|\/\*.*?\*\/)+/gs;

// `;`, `{` and `}`, except inside parentheses, so `url(data:…;base64,…)` stays whole. Quotes
// aren't handled: `content: ";"` is read wrong.
const DELIMITER = /([;{}])(?![^(]*\))/;

// A comma between selectors, not one inside `:is(a, b)`
const SELECTOR_COMMA = /,(?![^(]*\))/;

// At-rules whose contents aren't scoped: `@keyframes` and `@font-face`
const UNSCOPED_AT_RULE = /^@[kf]/;

/**
 * Compiles CSS text into minified CSS: `selector{property:value;}`, nested rules after their
 * parent's declarations, and `@import` first.
 *
 * @param opening What the CSS goes in: a class selector such as `.go123`, a keyframes
 *   at-rule such as `@keyframes go123`, or `''` for global CSS
 */
export const compile = (text: string, opening: string, prefixer?: Prefixer): string => {
    // Text and delimiters, alternating: `a:b`, `;`, `&:hover`, `{`, `c:d`, `;`, ``, `}`, …
    const tokens = text.replace(WHITESPACE, ' ').split(DELIMITER);
    let next = 0;
    let imports = '';

    // Reads a block's contents up to its closing brace, and returns its CSS
    const block = (prelude: string, parentSelector: string): string => {
        const isAtRule = prelude[0] == '@';
        const selector = isAtRule
            ? UNSCOPED_AT_RULE.test(prelude)
                ? ''
                : parentSelector
            : nest(parentSelector, prelude);
        let declarations = '';
        let rules = '';

        while (next < tokens.length) {
            const text = tokens[next++].trim();
            const delimiter = tokens[next++];

            if (delimiter == '{') {
                rules += block(text, selector);
                continue;
            }

            if (text[0] == '@') {
                // A statement such as `@import url(…)`
                imports += text + ';';
            } else if (text) {
                declarations += declaration(text, prefixer);
            }

            if (delimiter == '}') break;
        }

        const css =
            (selector && declarations ? selector + '{' + declarations + '}' : declarations) + rules;
        return isAtRule ? prelude + '{' + css + '}' : css;
    };

    const css = block(opening, '');
    return imports + css;
};

/**
 * Joins a nested selector to its parent: `&` stands for the parent, and a selector without
 * one is a descendant. Each selector of a list is joined to each of the parent's.
 */
const nest = (parent: string, child: string): string =>
    parent
        .split(SELECTOR_COMMA)
        .flatMap((parentPart) =>
            child
                .split(SELECTOR_COMMA)
                .map((childPart) =>
                    childPart.includes('&')
                        ? childPart.replaceAll('&', parentPart)
                        : parentPart
                          ? parentPart + ' ' + childPart
                          : childPart
                )
        )
        .join(',');

/** `property: value` as CSS, with camelCase properties in kebab-case */
const declaration = (text: string, prefixer?: Prefixer): string => {
    const [name, value] = text.split(/ ?: ?(.*)/);
    // Custom properties keep their case
    const property = name[1] == '-' ? name : name.replace(/[A-Z]/g, '-$&').toLowerCase();
    return prefixer ? prefixer(property, value) : property + ':' + value + ';';
};
