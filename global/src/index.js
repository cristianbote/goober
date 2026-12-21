import { styled, glob } from 'goober';

export { glob };

/**
 * Creates a component that writes global styles when it renders, and renders nothing.
 * When it renders again with different CSS, the new CSS replaces what it wrote before.
 */
export function createGlobalStyles(styles, ...values) {
    // Sloppy-mode calls get the global object as `this`, which has no options
    let target = this && !this.Math ? this.target : undefined;
    let props;
    let previousCss;

    // Called by the core in place of its own write, with the CSS of this render
    let write = (sheet, css) => {
        let current = sheet.data;
        if (previousCss && previousCss != css && current.includes(previousCss)) {
            sheet.data = current.replace(previousCss, () => css);
        } else if (!current.includes(css)) {
            sheet.data += css;
        }
        // Unchanged CSS writes nothing: any write makes the browser parse the sheet again
        previousCss = css;
    };

    // glob() calls style functions without props, so give them this render's
    let withProps = (value) =>
        typeof value == 'function' && !value.selector ? () => value(props) : value;

    // A styled component that writes nothing, only to get props and theme the way styled
    // does: the theme hook must run on every render
    let ReadProps = styled('div')((componentProps) => {
        props = componentProps;
        return '';
    });

    return function GlobalStyles(componentProps) {
        ReadProps(componentProps);
        glob.call(
            { target, write },
            Array.isArray(styles) && !styles.raw ? styles.map(withProps) : withProps(styles),
            ...values.map(withProps)
        );
        return null;
    };
}
