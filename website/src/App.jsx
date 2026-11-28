import { LocationProvider, Router, ErrorBoundary } from 'preact-iso';
import { h } from 'preact';
import { setup } from 'goober';
import { prefix } from 'goober/prefixer';
import { shouldForwardProp } from 'goober/should-forward-prop';

import { Nav, Footer } from './components/shell/shell';
import { GlobalStyles } from './styles/global';

import Home from './pages/home/index';
import TheGreatShaveOff from './pages/the-great-shave-off/index';
import NotFound from './pages/NotFound';

setup(
    h,
    prefix,
    undefined,
    shouldForwardProp((prop) => prop[0] !== '$')
);

export function App() {
    return (
        <LocationProvider>
            <GlobalStyles />
            <Nav />
            <ErrorBoundary>
                <Router>
                    <Home path="/" />
                    <TheGreatShaveOff path="/the-great-shave-off" />
                    <NotFound default />
                </Router>
            </ErrorBoundary>
            <Footer />
        </LocationProvider>
    );
}
