import { Container, Title, Button } from '../components/ui';

const NotFound = () => (
    <main>
        <section style="padding-block:clamp(3rem,8vw,6rem) clamp(4rem,9vw,7rem)">
            <Container>
                <Title as="h1">404. Nothing in this jar.</Title>
                <p style="margin:1.25rem 0 2rem;color:var(--muted)">That page is gone.</p>
                <Button href="/">Back home</Button>
            </Container>
        </section>
    </main>
);

export default NotFound;
