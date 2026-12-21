/** The public types. The functions themselves are typed where they are defined. */
import { Properties as CSSProperties } from 'csstype';

export interface DefaultTheme {}

export type Theme<T extends object> = keyof T extends never ? T : { theme: T };

export interface StyledFunction {
    /** Used when creating a styled component from a native HTML element */
    <T extends keyof React.JSX.IntrinsicElements, P extends Object = {}>(
        tag: T,
        forwardRef?: ForwardRefFunction
    ): Tagged<
        React.JSX.LibraryManagedAttributes<T, React.JSX.IntrinsicElements[T]> &
            P &
            Theme<DefaultTheme>
    >;

    /** Used to extend other styled components. Inherits props from the extended component */
    <PP extends Object = {}, P extends Object = {}>(
        tag: (props: PP, ...args: any[]) => any,
        forwardRef?: ForwardRefFunction
    ): Tagged<PP & P & Theme<DefaultTheme>>;

    /**

     * Used when creating a component from a string (html native) but using a non HTML standard

     * component, such as when you want to style web components

     */
    <P extends Object = {}>(tag: string): Tagged<P & Partial<React.JSX.ElementChildrenAttribute>>;

    /** Used to create a styled component from a JSX element (both functional and class-based) */
    <T extends React.JSX.Element | React.JSX.ElementClass, P extends Object = {}>(
        tag: T,
        forwardRef?: ForwardRefFunction
    ): Tagged<P>;
}

/** Used when creating a styled component from a native HTML element with the babel-plugin-transform-goober parser */
export type BabelPluginTransformGooberStyledFunction = {
    [T in keyof React.JSX.IntrinsicElements]: Tagged<
        React.JSX.LibraryManagedAttributes<T, React.JSX.IntrinsicElements[T]> & Theme<DefaultTheme>
    >;
};

export type ForwardRefFunction = {
    (props: any, ref: any): any;
};

export type ForwardPropsFunction = (props: object) => void;

export type StyledVNode<T> = ((props: T, ...args: any[]) => any) & {
    defaultProps?: T;
    displayName?: string;
    /** The class selector of this component, for use in other styles */
    selector: string;
};

export type StylesGenerator<P extends Object = {}> = (props: P) => CSSAttribute | string;

export type Tagged<P extends Object = {}> = <PP extends Object = { as?: any }>(
    tag:
        | CSSAttribute
        | (CSSAttribute | StylesGenerator<P & PP>)[]
        | TemplateStringsArray
        | string
        | StylesGenerator<P & PP>,
    ...props: Array<
        string | number | ((props: P & PP) => CSSAttribute | string | number | false | undefined)
    >
) => StyledVNode<Omit<P & PP, keyof Theme<DefaultTheme>>>;

export interface CSSAttribute extends CSSProperties {
    [key: string]: CSSAttribute | string | number | undefined | null;
}
