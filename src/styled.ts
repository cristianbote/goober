import { hash } from './hash';
import { forwardProps, pragma, useTheme } from './settings';
import { toCss } from './to-css';
import { write } from './write';

type Component = ((props: Record<string, any>, ref?: unknown) => unknown) & {
    selector?: string;
    /** A class name a compile-time transform may set, such as `App__Button-go-1` */
    className?: string;
};

type ForwardRef = (render: (props: any, ref: any) => unknown) => any;

/**
 * Returns a function that takes styles, like `css`, and returns a component that renders
 * `tag` with their class.
 */
export function styled(this: unknown, tag: any, forwardRef?: ForwardRef) {
    // Read when CSS is written, so a target set on a bound context later still counts
    const context = this;

    return (styles: unknown, ...values: unknown[]) => {
        const id = componentId(tag, styles, values);

        const Styled: Component = (props, ref) => {
            const ownProps = { ...props };
            const passedClassName = ownProps.className || Component.className;
            // A hook: called on every render
            const theme = useTheme && useTheme();

            const className = write(
                context,
                toCss(styles, { theme, ...ownProps }, values),
                '.',
                passedClassName
            );
            ownProps.className =
                className + ' ' + id + (passedClassName ? ' ' + passedClassName : '');

            if (forwardRef) ownProps.ref = ref;

            // `as` replaces an element, and passes through a component to the element it renders
            let element = tag;
            if (typeof tag == 'string' && 'as' in ownProps) {
                element = ownProps.as || tag;
                delete ownProps.as;
            }

            if (typeof element == 'string' && forwardProps) forwardProps(ownProps);

            return pragma(element, ownProps);
        };

        const Component: Component = forwardRef ? forwardRef(Styled) : Styled;

        // Lets other styles target this component, as in `${Component} { ... }`
        Component.selector = '.' + id;

        return Component;
    };
}

// Counts identical definitions within one synchronous run, such as a module graph evaluating.
// It restarts with the next run, so modules evaluated again, as on a server and then in a
// browser, give the same ids.
let definitionCounts: Record<string, number> | undefined;

/**
 * The class of a component. It must be the same on server and client, so it comes from the
 * definition: a component tag drops out (functions don't serialize), since its source can
 * differ between builds.
 */
const componentId = (tag: unknown, styles: unknown, values: unknown[]): string => {
    const definition = JSON.stringify([tag, styles, values], (_, value) =>
        typeof value == 'bigint' ? String(value) : value
    );

    if (!definitionCounts) {
        definitionCounts = {};
        queueMicrotask(() => (definitionCounts = undefined));
    }

    const count = (definitionCounts[definition] || 0) + 1;
    definitionCounts[definition] = count;

    return hash(definition + count);
};
