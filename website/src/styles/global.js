import { createGlobalStyles } from 'goober/global';

export const GlobalStyles = createGlobalStyles`
	@font-face {
		font-family: 'Big Shoulders Display';
		font-style: normal;
		font-weight: 800;
		font-display: swap;
		src: url('/fonts/big-shoulders-display-800-latin.woff2') format('woff2');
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

		--bg: oklch(0.155 0.006 70);
		--surface: oklch(0.2 0.007 70);
		--surface-2: oklch(0.245 0.008 70);
		--line: oklch(1 0 0 / 0.09);
		--line-strong: oklch(1 0 0 / 0.17);
		--text: oklch(0.95 0.01 85);
		--muted: oklch(0.76 0.012 80);
		--faint: oklch(0.67 0.012 80);
		--accent: oklch(0.7 0.19 42);
		--accent-strong: oklch(0.76 0.17 45);
		--on-accent: oklch(0.16 0.02 40);

		--syn-keyword: oklch(0.76 0.12 305);
		--syn-string: oklch(0.83 0.1 90);
		--syn-fn: oklch(0.8 0.1 200);
		--syn-prop: oklch(0.8 0.1 200);
		--syn-selector: oklch(0.76 0.14 42);

		--font-display: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		--font-body: 'Hanken Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif;
		--font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;

		--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
		--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);

		--page: 72rem;
		--gutter: clamp(1.25rem, 4vw, 2.5rem);
		--nav-h: 4rem;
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
	code {
		font-family: var(--font-mono);
	}

	img,
	svg {
		display: block;
		max-width: 100%;
	}

	::selection {
		background: var(--accent);
		color: var(--on-accent);
	}

	:focus-visible {
		outline: 2px solid var(--accent-strong);
		outline-offset: 3px;
		border-radius: 4px;
	}

	@media (prefers-reduced-motion: reduce) {
		html {
			scroll-behavior: auto;
		}
	}
`;
