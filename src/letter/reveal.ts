export function splitWords(p: string): string[] {
  return p.split(/\s+/).filter(Boolean)
}

export function visibleWordCount(progress: number, total: number): number {
  const clamped = Math.min(1, Math.max(0, progress))
  return Math.round(clamped * total)
}
