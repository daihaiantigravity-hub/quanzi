type CloseHandler = () => void

const stack: symbol[] = []
const handlers = new Map<symbol, CloseHandler>()
let listenerAttached = false

function onGlobalKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape' || stack.length === 0) return
  const topId = stack[stack.length - 1]
  const close = handlers.get(topId)
  if (close) {
    e.preventDefault()
    e.stopPropagation()
    close()
  }
}

export function registerOverlay(id: symbol, onClose: CloseHandler): () => void {
  if (!listenerAttached && typeof window !== 'undefined') {
    window.addEventListener('keydown', onGlobalKeyDown, true)
    listenerAttached = true
  }
  stack.push(id)
  handlers.set(id, onClose)

  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }

  return () => {
    const idx = stack.lastIndexOf(id)
    if (idx !== -1) stack.splice(idx, 1)
    handlers.delete(id)
    if (typeof document !== 'undefined' && stack.length === 0) {
      document.body.style.overflow = ''
    }
  }
}
