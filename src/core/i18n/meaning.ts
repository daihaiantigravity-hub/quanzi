type MeaningFields = { meaningVi?: string; meaningEn?: string }

/** Select the best meaning available for a UI locale (the catalog has no zh field yet). */
export function getLocalizedMeaning(item: MeaningFields, language: string | undefined): string {
  if (language?.split('-')[0] === 'vi') return item.meaningVi || item.meaningEn || ''
  return item.meaningEn || item.meaningVi || ''
}
