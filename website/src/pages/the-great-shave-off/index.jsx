import { styled } from 'goober';
import { Container, Section, SectionTitle } from '../../components/ui';

const Body = styled('div')`
    max-width: 40rem;
    margin-top: 2.5rem;
    display: grid;
    gap: 1.25rem;
    color: var(--muted);

    strong {
        color: var(--text);
        font-weight: 600;
    }
    a {
        color: var(--accent-strong);
        text-decoration: underline;
        text-decoration-color: oklch(0.7 0.19 42 / 0.4);
        text-underline-offset: 0.2em;
    }
    h2 {
        margin-top: 1.5rem;
        color: var(--text);
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 2rem;
        line-height: 1;
        text-transform: uppercase;
    }
    ol {
        display: grid;
        gap: 1rem;
        margin: 0;
        padding-left: 1.25rem;
    }
    ol small {
        display: block;
        margin-top: 0.25rem;
        color: var(--faint);
        font-size: 0.9375rem;
    }
    pre {
        margin: 0;
        padding: 1rem 1.25rem;
        border-radius: 10px;
        background: var(--surface);
        box-shadow: 0 0 0 1px var(--line-strong);
        color: var(--text);
        font-size: 0.875rem;
    }
`;

export default function TheGreatShaveOff() {
    return (
        <main>
            <Section style="padding-top:clamp(3.5rem,8vw,6rem)">
                <Container>
                    <SectionTitle as="h1">The Great Shave Off</SectionTitle>
                    <Body>
                        <p>
                            goober is all about keeping it small while offering the same
                            functionality. So we're running a challenge open to{' '}
                            <strong>everyone</strong>.
                        </p>
                        <p>
                            In exchange for your byte shavings we offer <strong>1 USD</strong> for
                            each <strong>1 B</strong> removed from goober's output, minified and
                            gzipped.
                        </p>
                        <h2>How it works</h2>
                        <ol>
                            <li>
                                Clone the repo:{' '}
                                <a href="https://github.com/cristianbote/goober">
                                    github.com/cristianbote/goober
                                </a>
                            </li>
                            <li>Shave off some bytes.</li>
                            <li>
                                Open a PR with the changes.
                                <small>
                                    Each PR runs an action that builds the changes and computes the
                                    shavings.
                                </small>
                            </li>
                            <li>
                                Submit an expense on goober's Open Collective:{' '}
                                <a href="https://opencollective.com/goober">
                                    opencollective.com/goober
                                </a>
                                <small>Use the number of bytes the action reports.</small>
                            </li>
                        </ol>
                        <pre>{`-1 B    = 1 USD\n-10 B   = 10 USD\n-100 B  = 100 USD`}</pre>
                        <p>
                            That's about it. If you have questions, open an issue. The challenge is
                            possible because of our backers, and you can become one at{' '}
                            <a href="https://opencollective.com/goober">
                                opencollective.com/goober
                            </a>
                            .
                        </p>
                    </Body>
                </Container>
            </Section>
        </main>
    );
}
