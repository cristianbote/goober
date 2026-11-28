import { Container, Section, SectionTitle, Button } from '../components/ui';

const NotFound = () => (
    <main>
        <Section>
            <Container>
                <SectionTitle as="h1">404. Nothing in this crate.</SectionTitle>
                <p style="margin:1.25rem 0 2rem;color:var(--muted)">That page is gone.</p>
                <Button href="/">Back home</Button>
            </Container>
        </Section>
    </main>
);

export default NotFound;
