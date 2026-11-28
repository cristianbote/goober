import { Hero } from './hero';
import { Peanuts } from './jars';
import { Play } from './play';
import { Api } from './api';
import { Agents } from './agents';
import { Shave, Closer } from './banners';

export default function Home() {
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
