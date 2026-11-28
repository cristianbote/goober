import { styled } from 'goober';
import { Container, Button, InstallCommand, SectionTitle } from '../../components/ui';
import { ArrowIcon } from '../../components/icons';

const Strip = styled('section')`
    border-block: 1px dashed var(--line-strong);
    padding-block: 2rem;
`;

const StripRow = styled('div')`
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 1rem 2.5rem;

    h2 {
        font-family: var(--font-display);
        font-weight: 800;
        font-size: clamp(1.75rem, 4vw, 2.5rem);
        line-height: 1;
        text-transform: uppercase;
    }
    p {
        color: var(--muted);
        max-width: 34rem;
    }
    strong {
        color: var(--text);
        font-weight: 600;
    }

    @media (max-width: 52rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const Shave = () => (
    <Strip>
        <Container>
            <StripRow>
                <h2>The Great Shave Off</h2>
                <p>
                    Remove bytes from goober's minified, gzipped output and get paid{' '}
                    <strong>$1 for every byte</strong>.
                </p>
                <Button $variant="ghost" href="/the-great-shave-off">
                    Join the challenge
                    <ArrowIcon />
                </Button>
            </StripRow>
        </Container>
    </Strip>
);

const Close = styled('section')`
    padding-block: clamp(4.5rem, 10vw, 8rem);
`;

const CloseRow = styled('div')`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 28rem);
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
                <SectionTitle>Take goober for a spin.</SectionTitle>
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
