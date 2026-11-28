import { createGlobalStyles } from 'goober/global';

export const GlobalStyles = createGlobalStyles`
	@font-face {
		font-family: 'Bricolage Grotesque';
		font-style: normal;
		font-weight: 800;
		font-display: swap;
		src: url('/fonts/bricolage-grotesque-800-latin.woff2') format('woff2');
	}

	@font-face {
		font-family: 'Hanken Grotesk';
		font-style: normal;
		font-weight: 100 900;
		font-display: swap;
		src: url('/fonts/hanken-grotesk-latin.woff2') format('woff2');
	}

	@font-face {
		font-family: 'JetBrains Mono';
		font-style: normal;
		font-weight: 100 800;
		font-display: swap;
		src: url('/fonts/jetbrains-mono-latin.woff2') format('woff2');
	}

	:root {
		color-scheme: dark;

		--bg: #141014;
		--surface: #1e181e;
		--surface-2: #292129;
		--line: oklch(1 0 0 / 0.1);
		--line-strong: oklch(1 0 0 / 0.2);
		--text: #f3ead9;
		--muted: #bfb3a6;
		--faint: #a89c91;

		--coral: #ed553b;
		--salmon: #f17964;
		--teal: #30a5b0;
		--teal-deep: #0894a1;
		--violet: #8c76ff;
		--cream: #f5e6c8;
		--shell: #e9c58a;
		--ink: #1a1110;

		--syn-keyword: #b9a8ff;
		--syn-string: #f3cf8a;
		--syn-fn: #6fd0d9;
		--syn-prop: #6fd0d9;
		--syn-selector: #ff8d76;

		--font-display: 'Bricolage Grotesque', 'Arial Rounded MT Bold', system-ui, sans-serif;
		--font-body: 'Hanken Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif;
		--font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;

		--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
		--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);

		--page: 74rem;
		--gutter: clamp(1rem, 3.5vw, 2.5rem);
		--nav-h: 4.25rem;
		--slab-r: clamp(1.5rem, 3vw, 2.25rem);
	}

	*,
	*::before,
	*::after {
		box-sizing: border-box;
	}

	html {
		-webkit-text-size-adjust: 100%;
		scroll-behavior: smooth;
		scroll-padding-top: calc(var(--nav-h) + 1rem);
		scrollbar-color: var(--line-strong) transparent;
	}

	body {
		margin: 0;
		min-height: 100vh;
		background: var(--bg);
		color: var(--text);
		font: 400 1.0625rem/1.6 var(--font-body);
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
		text-rendering: optimizeLegibility;
		overflow-x: hidden;
	}

	#app {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}

	h1,
	h2,
	h3,
	p {
		margin: 0;
	}

	h1,
	h2,
	h3 {
		text-wrap: balance;
	}

	p {
		text-wrap: pretty;
	}

	a {
		color: inherit;
		text-decoration: none;
	}

	button {
		font: inherit;
		color: inherit;
	}

	pre,
	code,
	textarea {
		font-family: var(--font-mono);
	}

	img,
	svg,
	canvas {
		display: block;
		max-width: 100%;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}

	::selection {
		background: var(--coral);
		color: var(--ink);
	}

	:focus-visible {
		outline: 3px solid var(--focus, var(--violet));
		outline-offset: 3px;
		border-radius: 6px;
	}

	@media (prefers-reduced-motion: reduce) {
		html {
			scroll-behavior: auto;
		}
	}
`;
