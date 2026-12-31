import { getStudyItemById } from '../../data/basicSet'
import type { CustomEntryRecord, PracticeItem, ScriptSystem } from '../../types/domain.types'

/** Resolve a saved deck membership to the form selected for this session. */
export function resolveDeckItemForScript(
  cardId: string,
  script: ScriptSystem,
  customEntries: ReadonlyArray<CustomEntryRecord>,
): PracticeItem | undefined {
  let source = getStudyItemById(cardId, customEntries)
  if (cardId.startsWith('custom-')) {
    const text = cardId.slice('custom-'.length)
    const known = getStudyItemById(`basic-${text}`) ?? getStudyItemById(`trad-${text}`)
    if (known && known.simplified !== known.traditional) {
      const selectedText = script === 'traditional' ? known.traditional : known.simplified
      if (selectedText === text) return source
      const targetId = script === 'traditional' ? `trad-${selectedText}` : `basic-${selectedText}`
      return getStudyItemById(targetId) ?? source
    }
  }
  if (!source || source.simplified === source.traditional) return source

  const text = script === 'traditional' ? source.traditional : source.simplified
  const targetId = source.id.startsWith('custom-')
    ? `custom-${text}`
    : script === 'traditional' ? `trad-${text}` : `basic-${text}`
  return getStudyItemById(targetId, customEntries) ?? source
}
