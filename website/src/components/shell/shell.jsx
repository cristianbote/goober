import { styled } from 'goober';
import { Container } from '../ui';
import { GitHubIcon, PeanutMark } from '../icons';

const Bar = styled('header')`
    position: sticky;
    top: 0;
    z-index: 10;
    background: var(--bg);
    box-shadow: 0 1px 0 var(--line);
`;

const Row = styled('div')`
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: var(--nav-h);
`;

const Brand = styled('a')`
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text);
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 1.75rem;
    line-height: 1;
    letter-spacing: 0.01em;
    text-transform: uppercase;

    svg {
        color: var(--accent);
    }
`;

const Links = styled('nav')`
    display: flex;
    align-items: center;
    gap: 0.25rem;
`;

const NavLink = styled('a')(
    ({ $minor }) => `
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    height: 2.5rem;
    padding: 0 0.75rem;
    border-radius: 8px;
    color: var(--muted);
    font-size: 0.9375rem;
    font-weight: 500;
    -webkit-tap-highlight-color: transparent;
    transition: color 160ms ease, background-color 160ms ease;

    ${$minor ? '@media (max-width: 40rem) { display: none; }' : ''}

    @media (hover: hover) {
        &:hover {
            color: var(--text);
            background: oklch(1 0 0 / 0.06);
        }
    }
`
);

export const Nav = () => (
    <Bar>
        <Container>
            <Row>
                <Brand href="/" aria-label="goober home">
                    <PeanutMark />
                    goober
                </Brand>
                <Links aria-label="Primary">
                    <NavLink $minor href="/#weigh">
                        Weigh-in
                    </NavLink>
                    <NavLink $minor href="/#agents">
                        For agents
                    </NavLink>
                    <NavLink href="https://goober.js.org/">Docs</NavLink>
                    <NavLink href="https://github.com/cristianbote/goober" aria-label="GitHub">
                        <GitHubIcon />
                        <span>GitHub</span>
                    </NavLink>
                </Links>
            </Row>
        </Container>
    </Bar>
);

const Foot = styled('footer')`
    margin-top: auto;
    border-top: 1px solid var(--line);
    padding-block: 3rem 3.5rem;
    color: var(--muted);
    font-size: 0.9375rem;
`;

const FootGrid = styled('div')`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 2.5rem;

    h3 {
        margin-bottom: 0.75rem;
        color: var(--text);
        font-size: 0.9375rem;
        font-weight: 600;
    }
    ul {
        display: grid;
        gap: 0.5rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }
    a {
        transition: color 160ms ease;
    }
    @media (hover: hover) {
        a:hover {
            color: var(--text);
        }
    }
`;

const Wordmark = styled('p')`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    color: var(--text);
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 1.5rem;
    text-transform: uppercase;

    svg {
        color: var(--accent);
    }
`;

export const Footer = () => (
    <Foot>
        <Container>
            <FootGrid>
                <div>
                    <Wordmark>
                        <PeanutMark size={22} />
                        goober
                    </Wordmark>
                    <p>css-in-js at the cost of peanuts.</p>
                    <p style="margin-top:0.5rem">Maintained with love by a bunch of good people.</p>
                </div>
                <div>
                    <h3>Learn</h3>
                    <ul>
                        <li>
                            <a href="https://goober.js.org/">Documentation</a>
                        </li>
                        <li>
                            <a href="https://github.com/cristianbote/goober#readme">README</a>
                        </li>
                        <li>
                            <a href="/the-great-shave-off">The Great Shave Off</a>
                        </li>
                    </ul>
                </div>
                <div>
                    <h3>Agents</h3>
                    <ul>
                        <li>
                            <a href="/llms.txt">llms.txt</a>
                        </li>
                        <li>
                            <a href="/llms-full.txt">llms-full.txt</a>
                        </li>
                        <li>
                            <a href="/skill/SKILL.md">SKILL.md</a>
                        </li>
                    </ul>
                </div>
                <div>
                    <h3>Elsewhere</h3>
                    <ul>
                        <li>
                            <a href="https://github.com/cristianbote/goober">GitHub</a>
                        </li>
                        <li>
                            <a href="https://www.npmjs.com/package/goober">npm</a>
                        </li>
                        <li>
                            <a href="https://opencollective.com/goober">Open Collective</a>
                        </li>
                    </ul>
                </div>
            </FootGrid>
            <p style="margin-top:2.5rem;color:var(--faint);font-size:0.875rem">
                Built with Vite, Preact and goober.
            </p>
        </Container>
    </Foot>
);
