import { useEffect } from 'preact/hooks';
import { Hero } from './hero';
import { Peanuts } from './jars';
import { Play } from './play';
import { Api } from './api';
import { Agents } from './agents';
import { Shave, Closer } from './banners';

export default function Home() {
    // Looping animations keep producing frames even offscreen. Pause them there so typing
    // in the playground does not share the frame budget with an unseen marquee.
    useEffect(() => {
        const io = new IntersectionObserver((entries) => {
            for (const e of entries) e.target.dataset.off = !e.isIntersecting;
        });
        document.querySelectorAll('main > section').forEach((s) => io.observe(s));
        return () => io.disconnect();
    }, []);

    return (
        <main>
            <Hero />
            <Peanuts />
            <Play />
            <Api />
            <div style="height:var(--gutter)" />
            <Agents />
            <Shave />
            <Closer />
        </main>
    );
}
