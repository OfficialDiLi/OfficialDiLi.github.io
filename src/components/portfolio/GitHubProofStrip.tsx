'use client'

import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon, GithubIcon } from '@hugeicons/core-free-icons'
import {
  GITHUB_FALLBACK_SNAPSHOT,
  type GitHubProofSnapshot,
  type GitHubRepoItem,
} from '@/data/profile'

const CACHE_KEY = 'dili:gh-proof:v1'
const CACHE_TTL_MS = 15 * 60 * 1000

interface CachedPayload {
  savedAt: number
  data: GitHubProofSnapshot
}

function formatShortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

function readCache(): GitHubProofSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedPayload
    if (!parsed || typeof parsed.savedAt !== 'number' || !parsed.data) return null
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null
    return parsed.data
  } catch {
    return null
  }
}

function writeCache(data: GitHubProofSnapshot) {
  try {
    const payload: CachedPayload = { savedAt: Date.now(), data }
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage quota errors
  }
}

export function GitHubProofStrip() {
  const [snapshot, setSnapshot] = useState<GitHubProofSnapshot>(GITHUB_FALLBACK_SNAPSHOT)
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    const cached = readCache()
    if (cached) {
      setSnapshot(cached)
      setIsLive(true)
      return
    }

    const controller = new AbortController()

    async function fetchLiveProof() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch('https://api.github.com/users/OfficialDiLi', {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch('https://api.github.com/users/OfficialDiLi/repos?per_page=18&sort=updated', {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
        ])

        if (!userRes.ok || !reposRes.ok) return

        const user = (await userRes.json()) as {
          public_repos?: number
          followers?: number
          created_at?: string
          html_url?: string
        }
        const repos = (await reposRes.json()) as Array<{
          name: string
          html_url: string
          description: string | null
          language: string | null
          stargazers_count: number
          updated_at: string
          fork: boolean
        }>

        if (!Array.isArray(repos)) return

        const recentRepos: GitHubRepoItem[] = repos
          .filter((repo) => !repo.fork && repo.name.length > 2)
          .slice(0, 3)
          .map((repo) => ({
            name: repo.name,
            htmlUrl: repo.html_url,
            description:
              repo.description?.trim() || 'Open-source repository by OfficialDiLi.',
            language: repo.language,
            stars: repo.stargazers_count || 0,
            updatedAt: repo.updated_at,
          }))

        const nextSnapshot: GitHubProofSnapshot = {
          publicRepos:
            typeof user.public_repos === 'number'
              ? user.public_repos
              : GITHUB_FALLBACK_SNAPSHOT.publicRepos,
          followers:
            typeof user.followers === 'number'
              ? user.followers
              : GITHUB_FALLBACK_SNAPSHOT.followers,
          memberSinceYear: user.created_at
            ? new Date(user.created_at).getFullYear()
            : GITHUB_FALLBACK_SNAPSHOT.memberSinceYear,
          profileUrl: user.html_url || GITHUB_FALLBACK_SNAPSHOT.profileUrl,
          recentRepos:
            recentRepos.length > 0 ? recentRepos : GITHUB_FALLBACK_SNAPSHOT.recentRepos,
        }

        if (!controller.signal.aborted) {
          setSnapshot(nextSnapshot)
          setIsLive(true)
          writeCache(nextSnapshot)
        }
      } catch {
        // Keep verified fallback snapshot silently
      }
    }

    fetchLiveProof()
    return () => controller.abort()
  }, [])

  return (
    <section
      aria-label="Open source proof from GitHub"
      className="relative isolate border-t border-white/[0.08] py-12 text-[#f5f2ea] sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/[0.10] bg-[#06241b]/88 p-6 backdrop-blur-[2px] sm:p-7">
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                Open Source Proof {isLive ? '· Live from GitHub' : '· Verified Snapshot'}
              </p>
              <div className="mt-4 flex flex-wrap items-baseline gap-x-10 gap-y-4">
                <div>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#f5f2ea] sm:text-3xl">
                    {snapshot.publicRepos}
                  </p>
                  <p className="mt-0.5 text-xs text-[#a9bbb3]">Public Repositories</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#f5f2ea] sm:text-3xl">
                    {snapshot.followers}
                  </p>
                  <p className="mt-0.5 text-xs text-[#a9bbb3]">GitHub Followers</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#c8b273] sm:text-3xl">
                    {snapshot.memberSinceYear}
                  </p>
                  <p className="mt-0.5 text-xs text-[#a9bbb3]">Shipping Since</p>
                </div>
              </div>
            </div>

            <a
              href={snapshot.profileUrl}
              target="_blank"
              rel="me noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap font-mono text-xs font-medium text-[#c8b273] transition-colors duration-150 hover:text-[#e3ad00] md:self-auto"
            >
              <HugeiconsIcon icon={GithubIcon} size={15} />
              <span>@OfficialDiLi</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} />
            </a>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {snapshot.recentRepos.map((repo) => (
              <a
                key={repo.name}
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0a3125]/70 p-4 transition-colors duration-150 hover:border-[#c8b273]/40 hover:bg-[#0a3125]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-mono text-sm font-semibold text-[#f5f2ea] transition-colors group-hover:text-[#c8b273]">
                      {repo.name}
                    </h3>
                    <HugeiconsIcon
                      icon={ArrowUpRight01Icon}
                      size={15}
                      className="mt-0.5 shrink-0 text-[#a9bbb3] transition-colors group-hover:text-[#c8b273]"
                    />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#a9bbb3]">
                    {repo.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 font-mono text-[11px] tabular-nums text-[#a9bbb3]/85">
                  {repo.language && <span>{repo.language}</span>}
                  {repo.language && <span aria-hidden="true">·</span>}
                  <span>{repo.stars} stars</span>
                  {formatShortDate(repo.updatedAt) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(repo.updatedAt)}</span>
                    </>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
