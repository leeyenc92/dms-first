export const CssUnitRe = /^-?\d+(?:\.\d+)?(px|em|rem|%|vh|vw|vmin|vmax|ch|ex|cm|mm|in|pt|pc)$/i

export function isCssUnit(value: string | undefined): boolean {
  if (!value) return false
  return CssUnitRe.test(value)
}

