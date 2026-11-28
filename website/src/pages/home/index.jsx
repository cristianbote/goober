import { Hero } from './hero';
import { Weigh } from './weigh';
import { Tour } from './tour';
import { Agents } from './agents';
import { Shave, Closer } from './banners';

export default function Home() {
    return (
        <main>
            <Hero />
            <Weigh />
            <Tour />
            <Agents />
            <Shave />
            <Closer />
        </main>
    );
}
