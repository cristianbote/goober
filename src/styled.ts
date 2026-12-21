import type {
    BabelPluginTransformGooberStyledFunction,
    ForwardPropsFunction,
    StyledFunction
} from './types';
import { css } from './css';
import { parse } from './core/parse';
import { toHash } from './core/to-hash';

let h, useTheme, fwdProp;
let setup: <T>(
    pragma: T,
    prefixer?: (key: string, val: any) => string,
    theme?: Function,
    forwardProps?: ForwardPropsFunction
) => void = (pragma, prefix, theme, forwardProps) => {
    // Stored on parse, so parse needs no import of this module
    parse.p = prefix;

    h = pragma;
    useTheme = theme;
    fwdProp = forwardProps;
};

// Counts identical definitions within one synchronous run, such as a module graph evaluating.
// The count restarts with each run, so modules evaluated again, or components defined during
// render, keep their ids.
let definitions;
let componentId = (seed) => {
    if (!definitions) {
        definitions = {};
        Promise.resolve().then(() => (definitions = 0));
    }
    definitions[seed] = (definitions[seed] || 0) + 1;
    return toHash(seed + definitions[seed]);
};

/**
 * Returns a function that creates styled components for `tag`
 * @param {String|Function} tag
 * @param {Function} [forwardRef]
 */
let styled = function (tag, forwardRef) {
    // Write to our own object; read through to `this` unless it's the global object
    let _ctx = Object.create(this && !this.Object ? this : null);
    // A global component's last CSS, which its next render replaces (see hash)
    _ctx.r = '';

    return (..._args) => {
        // The id must match between server and client, so it comes from the definition.
        // A component tag is left out: its source can differ between builds.
        let id = componentId(
            (tag[0] ? tag : '') +
                JSON.stringify(_args, (key, value) =>
                    typeof value == 'bigint' ? '' + value : value
                )
        );

        // A function declaration renders faster here than a `let` arrow (#631)
        function Styled(props, ref) {
            let _props = Object.assign({}, props);
            let _previousClassName = _props.className || Component.className;

            _ctx.p = Object.assign({ theme: useTheme && useTheme() }, _props);

            // A goober class passed in belongs to styles that must win, such as those of a
            // component extending this one, so this component's CSS goes first
            _ctx.o = /go\d/.test(_previousClassName);

            _props.className =
                css.apply(_ctx, _args) +
                ' ' +
                id +
                (_previousClassName ? ' ' + _previousClassName : '');

            if (forwardRef) {
                _props.ref = ref;
            }

            // `as` replaces an element tag, not a component
            let _as = (tag[0] && _props.as) || tag;
            tag[0] && delete _props.as;

            _as[0] && fwdProp && fwdProp(_props);

            return h(_as, _props);
        }

        let Component = forwardRef ? forwardRef(Styled) : Styled;

        // Lets other styles target this component, as in `${Component} { ... }`
        Component.selector = '.' + id;

        return Component;
    };
} as StyledFunction & BabelPluginTransformGooberStyledFunction;

export { styled, setup };
