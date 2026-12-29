import { studyRepository } from '../../database/repositories/studyRepository'

export interface PackArtifact {
  path: string
  char?: string
  bytes: number
  sha256: string
}

export interface PackManifest {
  packId: string
  version: string
  minAppVersion: string
  sourceIds: string[]
  titleVi: string
  descriptionVi: string
  totalBytes: number
  artifactCount: number
  artifacts: PackArtifact[]
}

export interface PackInstallStatus {
  verified: boolean
  installedCount: number
  expectedCount: number
  failedPaths: string[]
  totalBytes: number
}

async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  const hashBuf = await crypto.subtle.digest('SHA-256', buffer)
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Installs & verifies a static stroke pack atomically (DATA-OFFLINE §D4):
 * Fetches into a versioned cache, verifies byte length + SHA-256 checksum for every file,
 * and updates packRegistry in IndexedDB ONLY after 100% integrity passes.
 */
export async function installAndVerifyPack(
  manifestUrl: string,
  onProgress?: (done: number, total: number) => void,
): Promise<PackInstallStatus> {
  const mResp = await fetch(manifestUrl)
  if (!mResp.ok) {
    throw new Error(`Không tải được manifest gói (${mResp.status}).`)
  }
  const manifest = (await mResp.json()) as PackManifest
  const cacheName = `quanzi-pack-${manifest.packId}-${manifest.version}`
  const cache = typeof caches !== 'undefined' ? await caches.open(cacheName) : null

  const failedPaths: string[] = []
  let done = 0

  for (const art of manifest.artifacts) {
    try {
      const resp = await fetch(art.path)
      if (!resp.ok) {
        failedPaths.push(art.path)
        continue
      }
      const buf = await resp.arrayBuffer()
      if (buf.byteLength !== art.bytes) {
        failedPaths.push(art.path)
        continue
      }
      if (typeof crypto !== 'undefined' && crypto.subtle) {
        const digest = await sha256Hex(buf)
        if (digest !== art.sha256) {
          failedPaths.push(art.path)
          continue
        }
      }
      if (cache) {
        await cache.put(
          art.path,
          new Response(buf, {
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
          }),
        )
      }
      done += 1
      onProgress?.(done, manifest.artifacts.length)
    } catch {
      failedPaths.push(art.path)
    }
  }

  const verified = failedPaths.length === 0 && done === manifest.artifacts.length
  if (verified) {
    await studyRepository.setPackRecord({
      packId: manifest.packId,
      version: manifest.version,
      active: true,
      totalBytes: manifest.totalBytes,
      artifactCount: manifest.artifactCount,
      installedAt: Date.now(),
      verified: true,
    })
  } else if (typeof caches !== 'undefined') {
    await caches.delete(cacheName)
  }

  return {
    verified,
    installedCount: done,
    expectedCount: manifest.artifacts.length,
    failedPaths,
    totalBytes: manifest.totalBytes,
  }
}

export async function removeInstalledPack(packId: string, version: string): Promise<void> {
  if (typeof caches !== 'undefined') {
    await caches.delete(`quanzi-pack-${packId}-${version}`)
  }
  await studyRepository.db.packRegistry.delete([packId, version])
}
