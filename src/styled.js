import { css } from './css';
import { parse } from './core/parse';

let h, useTheme, fwdProp;
let setup = (pragma, prefix, theme, forwardProps) => {
    // This one needs to stay in here, so we won't have cyclic dependencies
    parse.p = prefix;

    // These are scope to this context
    h = pragma;
    useTheme = theme;
    fwdProp = forwardProps;
};

/**
 * styled function
 * @param {string} tag
 * @param {function} forwardRef
 */
let styled = function (tag, forwardRef) {
    // Write to our own object; read through to `this` unless it's the global object
    let _ctx = Object.create(this && !this.Object ? this : null);

    return function () {
        // Bind the template once. Styled still updates _ctx for each render.
        let getClass = css.bind(_ctx, ...arguments);

        // A function declaration renders faster here than a `let` arrow (#631)
        function Styled(props, ref) {
            // Grab a shallow copy of the props
            let _props = Object.assign({}, props);

            // Keep a local reference to the previous className
            let _previousClassName = _props.className || Styled.className;

            // _ctx.p: is the props sent to the context
            _ctx.p = Object.assign({ theme: useTheme && useTheme() }, _props);

            // Set a flag if the current components had a previous className
            // similar to goober. This is the append/prepend flag
            _ctx.o = /go\d/.test(_previousClassName);

            _props.className =
                // Define the new className
                getClass() + (_previousClassName ? ' ' + _previousClassName : '');

            // If the forwardRef fun is defined we have the ref
            if (forwardRef) {
                _props.ref = ref;
            }

            // Assign the _as with the provided `tag` value
            let _as = (tag[0] && _props.as) || tag;
            tag[0] && delete _props.as;

            // Handle the forward props filter if defined and _as is a string
            _as[0] && fwdProp && fwdProp(_props);

            return h(_as, _props);
        }

        return forwardRef ? forwardRef(Styled) : Styled;
    };
};

export { styled, setup };
