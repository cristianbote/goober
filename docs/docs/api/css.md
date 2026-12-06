---
id: css
title: css
sidebar_label: css
---

`css(taggedTemplate)`

- `@returns {String}` Returns the className.

To create a className, you need to call `css` with your style rules in a tagged template.

```js
import { css } from "goober";

const BtnClassName = css`
  border-radius: 4px;
`;

// vanilla JS
const btn = document.querySelector("#btn");
// BtnClassName === 'g016232'
btn.classList.add(BtnClassName);

// JSX
// BtnClassName === 'g016232'
const App => <button className={BtnClassName}>click</button>
```

## Different ways of customizing `css`

### Passing props to `css` tagged templates

```js
import { css } from "goober";

// JSX
const CustomButton = (props) => (
  <button
    className={css`
      border-radius: ${props.size}px;
    `}
  >
    click
  </button>
);
```

### Using `css` with JSON/Object

```js
import { css } from "goober";
const BtnClassName = (props) =>
  css({
    background: props.color,
    borderRadius: props.radius + "px",
  });
```

**Notice:** using `css` with object can reduce your bundle size.

### Using `css` with arrays and functions

`css` also takes an array of style objects, which are merged in order. Falsy items are skipped, so you can add styles conditionally.

```js
import { css } from "goober";

const base = { padding: "8px" };
const BtnClassName = (props) =>
  css([base, props.active && { background: "dodgerblue" }]);
```

A function is accepted too, both as the argument and as an array item. Its return value is used as the styles. When `css` is called on its own, the function receives no props, so read props from the surrounding scope.

```js
import { css } from "goober";

const BtnClassName = (props) =>
  css(() => ({
    padding: props.size + "px",
    background: "tomato"
  }));
```

We also can declare the styles at the top of the file by wrapping `css` into a function that we call to get the className.

```js
import { css } from "goober";

const BtnClassName = (props) => css`
  border-radius: ${props.size}px;
`;

// vanilla JS
// BtnClassName({size:20}) -> g016360
const btn = document.querySelector("#btn");
btn.classList.add(BtnClassName({ size: 20 }));

// JSX
// BtnClassName({size:20}) -> g016360
const App = () => <button className={BtnClassName({ size: 20 })}>click</button>;
```

The difference between calling `css` directly and wrapping into a function is the timing of its execution. The former is when the component(file) is imported, the latter is when it is actually rendered.

If you use `extractCSS` for SSR, you may prefer to use the latter or `styled` api to avoid inconsistent results.
