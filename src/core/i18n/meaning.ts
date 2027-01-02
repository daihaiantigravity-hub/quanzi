type MeaningFields = { meaningVi?: string; meaningEn?: string }

/** Prefer the UI locale and fall back to the source meaning when no translation exists. */
export function getLocalizedMeaning(item: MeaningFields, language: string | undefined): string {
  if (language?.split('-')[0] === 'vi') return item.meaningVi || item.meaningEn || ''
  return item.meaningEn || item.meaningVi || ''
}
