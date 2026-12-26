/** @jest-environment node */

import { extractCss } from '../update';

it('returns the previous CSS and clears the same SSR collector once', () => {
    let content = 'a{color:teal;}';
    let events = [];
    const collector = {
        get data() {
            events.push('read');
            return content;
        },
        set data(next) {
            events.push('write:' + next);
            content = next;
        }
    };

    expect(extractCss(collector)).toBe('a{color:teal;}');
    expect(content).toBe('');
    expect(events).toEqual(['read', 'write:']);
    expect(extractCss(collector)).toBe('');
    expect(events).toEqual(['read', 'write:', 'read', 'write:']);
});
