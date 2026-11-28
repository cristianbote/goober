const Benchmark = require('benchmark');
const react = require('react');
const { renderToString: render } = require('react-dom/server');
const goober = require('goober');
goober.setup(react.createElement);
const sc = require('styled-components').default;
const em = require('@emotion/styled').default;
const inner = (p) => ({
    opacity: p.counter > 0.5 ? 1 : 0,
    '@media (min-width: 1px)': { rule: 'all' },
    '&:hover': { another: 1, display: 'space' }
});
const r = (F) => render(react.createElement(F, { counter: Math.random() }));
const res = {};
new Benchmark.Suite()
    .add('goober', () => r(goober.styled('div')(inner)))
    .add('styled-components', () => r(sc.div(inner)))
    .add('emotion', () => r(em.div(inner)))
    .on('cycle', (e) => {
        console.log(String(e.target));
        res[e.target.name] = Math.round(e.target.hz);
    })
    .on('complete', () => console.log(JSON.stringify(res)))
    .run();
