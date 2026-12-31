import { useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import styles from './RouteMotion.module.scss'

const mainTabs = new Set(['/home', '/sets', '/progress'])

function routeDepth(path: string): number {
  if (mainTabs.has(path)) return 0
  if (path.startsWith('/study/') || path.startsWith('/session/')) return 3
  if (path.startsWith('/sets/')) return 2
  return 1
}

export function RouteMotion() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef<string | null>(null)
  const currentPath = location.pathname
  const [motion, setMotion] = useState<'none' | 'tab' | 'forward' | 'back'>('none')

  useLayoutEffect(() => {
    const previous = previousPath.current
    if (previous && previous !== currentPath) {
      setMotion(mainTabs.has(previous) && mainTabs.has(currentPath)
        ? 'tab'
        : navigationType === 'POP' || routeDepth(currentPath) < routeDepth(previous)
          ? 'back'
          : 'forward')
    }
    previousPath.current = currentPath
  }, [currentPath, navigationType])

  return (
    <div key={currentPath} className={styles.route} data-motion={motion}>
      <Outlet />
    </div>
  )
}
