// Titels voor Google: Google toont ongeveer 60 tekens, de rest valt weg.
// Daarom eerst waar mensen op zoeken (naam + plaats), dan wat ze krijgen
// (menukaart, reviews, ...), en alleen zoveel als past. "| Tastory" vervalt
// als het anders niet past (Google zet de sitenaam er meestal zelf bij).
export const TITLE_MAX = 60;
const BRAND = ' | Tastory';

/** "a", "a & b", "a, b & c" */
export function joinAmp(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} & ${items[items.length - 1]}`;
}

/**
 * Langste titel die past: `${base}: ${extras}` met zoveel mogelijk extras,
 * het liefst met "| Tastory" erachter.
 */
export function fitTitle(base: string, extras: string[], max = TITLE_MAX): string {
  for (let k = extras.length; k >= 0; k--) {
    const text = k > 0 ? `${base}: ${joinAmp(extras.slice(0, k))}` : base;
    if ((text + BRAND).length <= max) return text + BRAND;
  }
  for (let k = extras.length; k >= 1; k--) {
    const text = `${base}: ${joinAmp(extras.slice(0, k))}`;
    if (text.length <= max) return text;
  }
  return base.length + BRAND.length <= max ? base + BRAND : base;
}
