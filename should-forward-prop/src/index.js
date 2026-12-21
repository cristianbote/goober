/**
 * Creates a `forwardProps` function for `setup` that removes the props `filter` rejects
 * @param {(prop: string) => boolean} filter
 */
export let shouldForwardProp = (filter) => (props) => {
    for (let prop in props) {
        if (!filter(prop)) delete props[prop];
    }
};
