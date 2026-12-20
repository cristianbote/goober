import { styled } from 'goober';

export { glob } from 'goober';

/**
 * Creates a component that writes global styles when it renders, and renders nothing
 */
export let createGlobalStyles = (...args) => {
    let GlobalStyled = styled.call({ g: 1 }, 'div')(...args);

    return (props) => (GlobalStyled(props), null);
};
