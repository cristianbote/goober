---
id: styled
title: styled
sidebar_label: styled
---

`styled(tagName: String | Function, forwardRef?: Function)`

- `@param {String|Function} tagName` The name of the dom element you'd like the styled to be applied to
- `@param {Function} forwardRef` Forward ref function. Usually `React.forwardRef`
- `@returns {Function}` Returns the tag template function.

```js
import { styled } from "goober";

const Btn = styled("button")`
  border-radius: 4px;
`;
```

## Different ways of customizing the styles

### Tagged templates functions

```js
import { styled } from "goober";

const Btn = styled("button")`
  border-radius: ${(props) => props.size}px;
`;

<Btn size={20} />;
```

### Function that returns a string

```js
import { styled } from "goober";

const Btn = styled("button")(
  (props) => `
  border-radius: ${props.size}px;
`
);

<Btn size={20} />;
```

### JSON/Object

```js
import { styled } from "goober";

const Btn = styled("button")((props) => ({
  borderRadius: props.size + "px",
}));

<Btn size={20} />;
```

### Arrays

```js
import { styled } from "goober";

const Btn = styled("button")([
  { color: "tomato" },
  ({ isPrimary }) => ({ background: isPrimary ? "cyan" : "gray" }),
]);

<Btn />; // This will render the `Button` with `background: gray;`
<Btn isPrimary />; // This will render the `Button` with `background: cyan;`
```

### Using the theme in each style format

After [setting up a theme](./setup.md#with-theme), each style function receives the current theme alongside the component's props.
These four buttons use the same theme color by default. A caller can override it with a `color` prop.

```js
import { styled } from "goober";

const textColor = ({ color, theme }) => color || theme.primary;

const TemplateButton = styled("button")`
  color: ${textColor};
`;

const StringButton = styled("button")((props) => `color: ${textColor(props)};`);

const ObjectButton = styled("button")((props) => ({ color: textColor(props) }));

const ArrayButton = styled("button")([{ padding: "4px" }, (props) => ({ color: textColor(props) })]);
```

### Forward ref function

As goober is JSX library agnostic, you need to pass in the forward ref function for the library you are using. Here's how you do it for React.  

```js
const Title = styled("h1", React.forwardRef)`
  font-weight: bold;
  color: dodgerblue;
`;
```

### Conditional styling

If the value of a property is `undefined` or `null`, goober will ommit them.

```js
const Btn = styled("button")(
  (props) => `
  border-radius: ${props.rounded};
`
);

<Btn rounded="2px" />; // => `border-radius: 2;`

let isRounded = false
<Btn rounded={isRounded ? "4px" : null} />; // => `border-radius: null;`

<Btn>; // => `border-radius: undefined;`
```
