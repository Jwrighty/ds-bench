/** Raw values and token uses in CSS declarations. Rules: SCORING.md, section 4. */
export type Declaration = { property: string; value: string; where: string };
export type Raw = { where: string; property: string; value: string; group: string };
export type StyleTally = { tokenUses: string[]; raw: Raw[]; unknownTokens: Raw[]; dimensions: number };

const NAMED = new Set("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(" "));
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)/gi;
const LENGTH = /(?<![\w.#-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em|pt|ch|ex|vh|vw|vmin|vmax)\b/gi;
const TIME = /(?<![\w.#-])(?:\d+\.?\d*|\.\d+)m?s\b/gi;
const NUMBER = /(?<![\w.#-])(?:\d+\.?\d*|\.\d+)(?![\w.%])/g;
const KEYWORD = /^(inherit|initial|unset|revert|revert-layer|normal|none|auto)$/i;

/** Variables React Aria sets at runtime; real, but not Cedar tokens. */
const RUNTIME = /^--(trigger-width|trigger-anchor-point|visual-viewport-height|page-height|tab-panel-(width|height)|disclosure-panel-(width|height))$/;

const kebab = (name: string) => (name.startsWith("--") ? name : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));

export function parseCss(source: string, where: string): Declaration[] {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  return [...text.matchAll(/(?<=^|[{;}])\s*(--[\w-]+|-?[a-z][a-z-]*)\s*:\s*([^;{}]+?)\s*(?=[;}]|$)/gi)].map((match) => {
    const at = match.index + match[0].search(/\S/);
    return { property: match[1], value: match[2], where: `${where}:${text.slice(0, at).split("\n").length}` };
  });
}

function split(value: string): { vars: string[]; rest: string } {
  const vars: string[] = [];
  // Drop `var(--name` and its closing bracket but keep any fallback, which is judged like any other value.
  const rest = value.replace(/\bvar\(\s*(--[\w-]+)\s*,?/g, (_, name) => {
    vars.push(name);
    return " (";
  }).replace(/url\([^)]*\)|"[^"]*"|'[^']*'/g, (s) => (s.startsWith("url") ? " " : s));
  return { vars, rest };
}

const isZero = (value: string) => Number.parseFloat(value) === 0;

function rawIn(property: string, rest: string): Array<[string, string]> {
  const found: Array<[string, string]> = [];
  const custom = property.startsWith("--");
  const add = (group: string, values: Iterable<string>) => { for (const v of values) if (!isZero(v)) found.push([group, v]); };
  const colors = [...(rest.match(COLOR) ?? [])];
  const bare = rest.replace(COLOR, " ");
  const canHoldColor = custom || /color|background|^border|^outline|shadow|^fill$|^stroke$|^text-decoration/.test(property);
  if (canHoldColor) {
    for (const c of colors) found.push(["color", c]);
    for (const word of bare.replace(/"[^"]*"|'[^']*'/g, " ").match(/(?<![\w-])[a-z]+(?![\w(-])/gi) ?? []) if (NAMED.has(word.toLowerCase())) found.push(["color", word]);
  }
  const lengths = bare.match(LENGTH) ?? [];
  if (custom) {
    add("custom", lengths);
    add("motion", bare.match(TIME) ?? []);
  } else if (/^(margin|padding|scroll-margin|scroll-padding)|^(row-|column-)?gap$/.test(property)) add("space", lengths);
  else if (/radius$/.test(property)) add("radius", lengths);
  else if (/^(border|outline)/.test(property) && property !== "border-spacing") add("border", lengths);
  else if (/^(font|font-size|font-weight|line-height|font-family)$/.test(property)) {
    add("type", lengths);
    if (property !== "font-family") {
      add("type", bare.replace(LENGTH, " ").match(NUMBER) ?? []);
      for (const word of bare.match(/\b(bold|bolder|lighter)\b/gi) ?? []) found.push(["type", word]);
    } else {
      const family = bare.replace(/[(),\s]/g, "");
      if (family && !KEYWORD.test(family)) found.push(["type", bare.trim()]);
    }
  } else if (/^(transition|animation)/.test(property)) {
    add("motion", bare.match(TIME) ?? []);
    for (const curve of bare.match(/cubic-bezier\([^)]*\)/gi) ?? []) found.push(["motion", curve]);
  }
  return found;
}

const DIMENSION = /^(min-|max-)?(width|height|inline-size|block-size)$|^(top|right|bottom|left|inset.*|flex-basis|grid-template.*)$/;

export function tallyStyles(declarations: Declaration[], cedarTokens: Set<string>): StyleTally {
  const local = new Set(declarations.filter((d) => d.property.startsWith("--")).map((d) => d.property));
  const tally: StyleTally = { tokenUses: [], raw: [], unknownTokens: [], dimensions: 0 };
  for (const declaration of declarations) {
    const property = kebab(declaration.property);
    const { vars, rest } = split(declaration.value);
    for (const name of vars) {
      if (cedarTokens.has(name)) tally.tokenUses.push(name);
      else if (!local.has(name) && !RUNTIME.test(name)) tally.unknownTokens.push({ where: declaration.where, property, value: name, group: "unknown" });
    }
    for (const [group, value] of rawIn(property, rest)) tally.raw.push({ where: declaration.where, property, value, group });
    if (DIMENSION.test(property)) tally.dimensions += rest.match(LENGTH)?.length ?? 0;
  }
  return tally;
}
