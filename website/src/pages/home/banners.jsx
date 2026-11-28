import { styled } from 'goober';
import { Container, Button, InstallCommand, Title } from '../../components/ui';
import { ArrowIcon } from '../../components/icons';

const Wrap = styled('section')`
    padding-block: clamp(3rem, 7vw, 5.5rem);
`;

const Ticket = styled('div')`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 1.25rem 2rem;
    max-width: 62rem;
    margin-inline: auto;
    padding: clamp(1.5rem, 3vw, 2.25rem) clamp(1.5rem, 4vw, 3rem);
    border-radius: 1.5rem;
    background: var(--cream);
    color: var(--ink);
    transform: rotate(-1.2deg);

    @media (max-width: 44rem) {
        grid-template-columns: minmax(0, 1fr);
        transform: none;
    }

    h2 {
        font-family: var(--font-display);
        font-weight: 800;
        font-size: clamp(1.75rem, 4vw, 2.75rem);
        line-height: 1;
        letter-spacing: -0.025em;
    }
    p {
        margin-top: 0.5rem;
        max-width: 34rem;
    }
    strong {
        font-weight: 800;
    }
`;

export const Shave = () => (
    <Wrap>
        <Container>
            <Ticket>
                <div>
                    <h2>The Great Shave Off</h2>
                    <p>
                        Remove bytes from goober's minified, gzipped output and get paid{' '}
                        <strong>$1 for every byte</strong>.
                    </p>
                </div>
                <Button $variant="ink" href="/the-great-shave-off">
                    Join the challenge
                    <ArrowIcon />
                </Button>
            </Ticket>
        </Container>
    </Wrap>
);

const Close = styled('section')`
    padding-block: clamp(2rem, 5vw, 4rem) clamp(4rem, 9vw, 7rem);
`;

const CloseRow = styled('div')`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 26rem);
    align-items: end;
    gap: 2rem 4rem;

    @media (max-width: 58rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const Stack = styled('div')`
    display: grid;
    gap: 0.875rem;
    justify-items: start;
`;

export const Closer = () => (
    <Close>
        <Container>
            <CloseRow>
                <Title>Take goober for a spin.</Title>
                <Stack>
                    <InstallCommand />
                    <Button href="https://goober.js.org/">
                        Read the docs
                        <ArrowIcon />
                    </Button>
                </Stack>
            </CloseRow>
        </Container>
    </Close>
);
