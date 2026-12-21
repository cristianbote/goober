import type { ForwardPropsFunction } from './types';

export type Pragma = (tag: any, props: Record<string, any>) => unknown;

/** Turns one declaration into CSS text, in place of `property:value;` */
export type Prefixer = (property: string, value: string) => string;

// What setup() was given. Live bindings: the modules that import them see each new value.
export let pragma: Pragma;
export let prefixer: Prefixer | undefined;
export let useTheme: (() => unknown) | undefined;
export let forwardProps: ForwardPropsFunction | undefined;

export const configure = (
    newPragma: Pragma,
    newPrefixer?: Prefixer,
    newUseTheme?: () => unknown,
    newForwardProps?: ForwardPropsFunction
): void => {
    pragma = newPragma;
    prefixer = newPrefixer;
    useTheme = newUseTheme;
    forwardProps = newForwardProps;
};
