/** Props passed to style functions: a component's props and theme */
export type Props = Record<string, any> | undefined;

/**
 * Turns styles, or one interpolated value, into CSS text.
 *
 * Styles can be a tagged template, a string, a style object, an array of style objects and
 * functions, or a function returning any of these. `values` are a tagged template's
 * interpolations; functions anywhere are called with `props`.
 *
 * A string is always written as is: a class is targeted with `.${className}`, and a component
 * with `${Component}`, which stands for its selector.
 */
export const toCss = (value: any, props?: Props, values?: unknown[]): string => {
    // `0` is a value; `false` from `condition && value`, `null` and `undefined` are nothing
    if (!value && value !== 0) return '';

    // A styled component, without rendering it
    if (value.selector) return value.selector;

    if (value.raw) {
        // A tagged template: its strings, with the values between them
        return (value as TemplateStringsArray).reduce(
            (text, string, i) => text + toCss(values![i - 1], props) + string
        );
    }

    if (typeof value == 'function') return toCss(value(props), props);

    if (Array.isArray(value)) {
        // Style objects merged into one, later properties overriding earlier ones
        return toCss(
            Object.assign(
                {},
                ...value.map((item) => (typeof item == 'function' ? item(props) : item))
            )
        );
    }

    if (typeof value == 'object') return objectToCss(value);

    return String(value);
};

/**
 * Turns a style object into CSS text, with keys as they are: this runs on every call, so the
 * parser, which runs only for new styles, turns camelCase into kebab-case.
 */
const objectToCss = (styles: Record<string, unknown>): string => {
    let css = '';
    for (const key in styles) {
        const value = styles[key];
        if (value == null) continue;
        if (typeof value == 'object') {
            css += key + '{' + objectToCss(value as Record<string, unknown>) + '}';
        } else {
            // `@import` takes its value after a space
            css += key + (key[0] == '@' ? ' ' : ':') + value + ';';
        }
    }
    return css;
};
