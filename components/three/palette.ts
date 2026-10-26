/**
 * Brand colours for the 3D scenes, kept in step with the CSS tokens in `app/globals.css`.
 * An enterprise azure-indigo: brighter in dark mode so it reads as light, deeper in light mode
 * so it holds contrast against the page.
 */

/** primary accent — live compute, packets, lit edges */
export const accent = (dark: boolean) => (dark ? "#5b8cff" : "#1d4ed8");
/** hottest highlight, used at the centre of glows */
export const accentHot = "#e4edff";
/** softer accent for outlines and secondary glows */
export const accentSoft = (dark: boolean) => (dark ? "#9cbcff" : "#4f7fe0");
/** indigo counter-colour for rim light */
export const violet = (dark: boolean) => (dark ? "#6366f1" : "#4f46e5");
/** cyan counter-colour for rim light */
export const cyan = "#22d3ee";
