import { configure, type Prefixer } from './settings';
import { styled as createStyled } from './styled';
import { toCss } from './to-css';
import type {
    BabelPluginTransformGooberStyledFunction,
    CSSAttribute,
    ForwardPropsFunction,
    StyledFunction,
    StyledVNode
} from './types';
import { clearCaches, write } from './write';

export type * from './types';
export { extractCss } from './write';

type Styles = CSSAttribute | TemplateStringsArray | string;
type Interpolation = string | number | StyledVNode<any>;

/**
 * Sets the function that creates elements, such as `h` or `React.createElement`, and
 * optionally a prefixer, a theme hook and a function that removes props before they reach
 * an element.
 */
export const setup = <T>(
    pragma: T,
    prefixer?: Prefixer,
    theme?: Function,
    forwardProps?: ForwardPropsFunction
): void => {
    configure(pragma as any, prefixer, theme as () => unknown, forwardProps);
    // Cached CSS was written through the previous prefixer
    clearCaches();
};

/** Returns a function that writes styles, of the kind that `opening` starts */
const writer = (opening: string) =>
    function (this: unknown, tag: Styles, ...props: Interpolation[]): string {
        return write(this, toCss(tag, undefined, props), opening);
    };

/** Writes styles scoped to a class, and returns the class name */
export const css = writer('.');

/** Writes global styles */
export const glob: (tag: Styles, ...props: Interpolation[]) => void = writer('');

/** Writes `@keyframes`, and returns their name */
export const keyframes = writer('@keyframes ');

export const styled = createStyled as StyledFunction & BabelPluginTransformGooberStyledFunction;
