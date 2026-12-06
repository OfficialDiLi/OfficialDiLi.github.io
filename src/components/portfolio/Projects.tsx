'use client'

import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { PROJECTS, type ProjectFilter, type ProjectItem } from '@/data/projects'
import { ProjectCard } from './ProjectCard'

type FilterTab = 'all' | ProjectFilter

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'ai-nlp', label: 'AI & NLP' },
  { value: 'agritech', label: 'AgriTech' },
  { value: 'systems', label: 'Systems' },
]

export interface ProjectsProps {
  projects?: ProjectItem[]
}

export function Projects({ projects = PROJECTS }: ProjectsProps) {
  const [filter, setFilter] = useState<FilterTab>('all')

  const visibleProjects =
    filter === 'all'
      ? projects
      : projects.filter((project) => project.filter === filter)

  return (
    <section
      id="featured-projects"
      className="relative isolate overflow-hidden bg-[#f9f7f1] py-24 text-[#022c22]"
    >
      {/* Ambient colour fields behind glass cards */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span className="absolute top-16 left-[8%] size-80 rounded-full bg-[#10b981]/18 blur-3xl" />
        <span className="absolute -bottom-20 right-[10%] size-96 rounded-full bg-[#c8b273]/25 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#064e3b] uppercase">
              Selected Work
            </p>
            <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              Projects &amp; Explorations
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#022c22]/75">
              Applied research, open-source experiments, and systems engineering across AI,
              indigenous language technology, and AgriTech. Select any card to open its full page.
            </p>
          </div>

          <GlassButton
            asChild
            size="lg"
            material="tinted"
            className="bg-[#022c22] text-[#f9f7f1] font-semibold whitespace-nowrap shrink-0 self-start md:self-auto"
            icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
          >
            <a
              href="https://github.com/OfficialDiLi"
              target="_blank"
              rel="noopener noreferrer"
            >
              All Repositories
            </a>
          </GlassButton>
        </div>

        <div className="mt-8 flex justify-start">
          <GlassTabs
            value={filter}
            onValueChange={(v) => setFilter(v as FilterTab)}
            options={FILTER_OPTIONS}
            aria-label="Filter projects by domain"
          />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              slug={project.slug}
              index={project.index}
              title={project.title}
              description={project.description}
              category={project.category}
              status={project.status}
              tags={project.tags}
              repoUrl={project.repoUrl}
              demoUrl={project.demoUrl}
              highlight={project.highlight}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
