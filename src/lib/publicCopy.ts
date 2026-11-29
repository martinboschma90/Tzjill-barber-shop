/** Drop the slogan from the studio lead. The hero keeps “A man’s world”. */
export function studioLead(text: string): string {
  return text
    .replace(/\s*A man['’]s world\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/** The studio heading already says the coupe is made to measure. */
export function heroSupport(text: string): string {
  return text
    .replace(/\s*Elke coupe op maat\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\.\s*\./g, '.')
    .trim()
}

/** The contact page already shows the street under the heading. */
export function contactLead(text: string): string {
  return text
    .replace(/\s*Voorstreek\s+18\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

const LOOK_SENTENCE =
  /Wij geven je de look die past bij persoonlijkheid, stijl en gezichtsvorm\.?\s*/gi
const CARE_ONLY = /^Ook de verzorging van haar, baard en gezicht\.?$/i

export function aboutParagraphs(lines: readonly string[]): string[] {
  return lines
    .map((line) => line.replace(LOOK_SENTENCE, '').replace(/\s{2,}/g, ' ').trim())
    .filter((line) => line && !CARE_ONLY.test(line))
}
