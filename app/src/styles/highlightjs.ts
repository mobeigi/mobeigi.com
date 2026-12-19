import { css } from 'styled-components';

/**
 * Set highlight.js CSS variables based on our theme.
 */
const HighlightJsStyles = css`
  /* Light Theme */
  [data-theme='light'] {
    --highlightjs-base00: #f9f9f9; /* Default Background */
    --highlightjs-base01: #e6e6e6; /* Lighter Background */
    --highlightjs-base02: #ded7d2; /* Selection Background */
    --highlightjs-base03: #6b6059; /* Comments, Invisibles */
    --highlightjs-base04: #006d93; /* Dark Foreground */
    --highlightjs-base05: #292522; /* Default Foreground */
    --highlightjs-base06: #292522; /* Light Foreground */
    --highlightjs-base07: #211e1c; /* Neutral palette endpoint (unused) */
    --highlightjs-base08: #ce004d; /* Variables, XML Tags */
    --highlightjs-base09: #c76e00; /* Integers, Constants */
    --highlightjs-base0A: #907700; /* Classes, Bold Text */
    --highlightjs-base0B: #347500; /* Strings, Markup Code */
    --highlightjs-base0C: #006ba8; /* Support, Escape Characters */
    --highlightjs-base0D: #005ce0; /* Functions, Methods */
    --highlightjs-base0E: #9010cd; /* Keywords, Selectors */
    --highlightjs-base0F: #c2253a; /* Deprecated, Embedded Tags */
    --highlightjs-line-number: #b1b1b1; /* Line numbers */
    --highlightjs-line-highlight: #e6e6e6; /* Highlighted line background */
  }

  /* Dark Theme */
  [data-theme='dark'] {
    --highlightjs-base00: #232323; /* Default Background */
    --highlightjs-base01: #303030; /* Lighter Background */
    --highlightjs-base02: #353535; /* Selection Background */
    --highlightjs-base03: #a9a9a9; /* Comments, Invisibles */
    --highlightjs-base04: #b2ccd6; /* Dark Foreground */
    --highlightjs-base05: #e3e3e3; /* Default Foreground */
    --highlightjs-base06: #e3e3e3; /* Light Foreground */
    --highlightjs-base07: #ffffff; /* Neutral palette endpoint (unused) */
    --highlightjs-base08: #f07178; /* Variables, XML Tags */
    --highlightjs-base09: #f78c6c; /* Integers, Constants */
    --highlightjs-base0A: #ffcb6b; /* Classes, Bold Text */
    --highlightjs-base0B: #6d9d58; /* Strings, Markup Code */
    --highlightjs-base0C: #89ddff; /* Support, Escape Characters */
    --highlightjs-base0D: #82aaff; /* Functions, Methods */
    --highlightjs-base0E: #c792ea; /* Keywords, Selectors */
    --highlightjs-base0F: #ef5263; /* Deprecated, Embedded Tags */
    --highlightjs-line-number: #737373; /* Line numbers */
    --highlightjs-line-highlight: #303030; /* Highlighted line background */
  }
`;

export default HighlightJsStyles;
