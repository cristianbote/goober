import { css } from './css';
import { parse } from './core/parse';
import { toHash } from './core/to-hash';

let h, useTheme, fwdProp;

// Counts identical definitions within one synchronous run, such as a module graph evaluating
let definitions;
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
    // This component's last global CSS, which its next render replaces
    _ctx.r = '';

    return (..._args) => {
        // The id must match between server and client, so it comes from the definition itself.
        // Identical definitions are numbered in order. The count restarts with each run, so
        // modules evaluated again, or components defined during render, keep their ids.
        let seed =
            (tag[0] ? tag : '') +
            JSON.stringify(_args, (key, value) => (typeof value == 'bigint' ? '' + value : value));
        if (!definitions) {
            definitions = {};
            Promise.resolve().then(() => (definitions = 0));
        }
        definitions[seed] = (definitions[seed] || 0) + 1;
        let id = toHash(seed + definitions[seed]);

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
                css.apply(_ctx, _args) +
                ' ' +
                id +
                (_previousClassName ? ' ' + _previousClassName : '');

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

        let Component = forwardRef ? forwardRef(Styled) : Styled;

        // Lets other styles target this component, as in `${Component} { ... }`
        Component.selector = '.' + id;

        return Component;
    };
};

export { styled, setup };
