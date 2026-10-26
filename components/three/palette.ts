/**
 * Brand colours for the 3D scenes, kept in step with the CSS tokens in `app/globals.css`.
 * The accent is a purplish pink: brighter in dark mode, deeper in light mode for contrast.
 */

/** primary accent — live compute, packets, lit edges */
export const accent = (dark: boolean) => (dark ? "#e35fe6" : "#b026b5");
/** hottest highlight, used at the centre of glows */
export const accentHot = "#ffd9fb";
/** softer accent for outlines and secondary glows */
export const accentSoft = (dark: boolean) => (dark ? "#f2a6f0" : "#d27ad6");
/** cool counter-colour for rim light */
export const violet = (dark: boolean) => (dark ? "#7c5cff" : "#6d4fe0");
/** warm counter-colour for rim light, replacing the old amber */
export const rose = "#ff6ec7";
