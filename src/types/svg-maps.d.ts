/** Type stub for @svg-maps/world (upstream d.ts references an unpublished
 *  "svg-maps__common" package that doesn't exist on npm). */
declare module "@svg-maps/world" {
  export interface SvgMapLocation {
    /** Country id, lowercase ISO 3166-1 alpha-2. */
    id: string;
    name: string;
    /** SVG path data (world map projection). */
    path: string;
  }
  export interface SvgMap {
    label: string;
    /** SVG viewBox, e.g. "0 0 1010 666". */
    viewBox: string;
    locations: SvgMapLocation[];
  }
  const world: SvgMap;
  export default world;
}
