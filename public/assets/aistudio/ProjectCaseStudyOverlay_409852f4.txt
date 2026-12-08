import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Github, Globe, Layers, Trophy, X } from 'lucide-react';
import { Flip, gsap, SplitText } from '../lib/gsapSetup';
import { useCaseStudy } from '../context/CaseStudyContext';
import { useSound } from '../context/SoundContext';
import LiquidGlass from './LiquidGlass';

const SCRAMBLE_CHARS = '0123456789/—_ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export default function ProjectCaseStudyOverlay() {
  const { activeCaseStudy, clearCaseStudy } = useCaseStudy();
  const { playFlipTransition } = useSound();

  const backdropRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const heroMediaRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLImageElement>(null);
  const eyebrowRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const isTransitioningRef = useRef(false);
  const activeStudyRef = useRef(activeCaseStudy);
  activeStudyRef.current = activeCaseStudy;

  const canUseSpatialFlip = () => {
    if (typeof window === 'undefined') return false;
    const isTabletUp = window.matchMedia('(min-width: 768px)').matches;
    const noReduced = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    return isTabletUp && noReduced;
  };

  useLayoutEffect(() => {
    if (!activeCaseStudy) return;

    const backdrop = backdropRef.current;
    const scrollContainer = scrollContainerRef.current;
    const topBar = topBarRef.current;
    const heroMedia = heroMediaRef.current;
    const heroImg = heroImgRef.current;
    const eyebrow = eyebrowRef.current;
    const title = titleRef.current;
    const body = bodyRef.current;
    const { sourceEl, project } = activeCaseStudy;

    if (!backdrop || !scrollContainer || !heroMedia || !body) return;

    isTransitioningRef.current = true;
    playFlipTransition(false);
    scrollContainer.scrollTop = 0;

    const indexNumber = project.id.replace(/\D+/g, '').padStart(2, '0') || '01';
    const eyebrowTargetText = `// CASE STUDY — ${indexNumber} / ${project.year}`;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doSpatialFlip = Boolean(sourceEl && canUseSpatialFlip());

    let splitCtx: gsap.Context | null = null;
    let openTl: gsap.core.Timeline | null = null;

    if (prefersReducedMotion) {
      gsap.set(backdrop, { opacity: 0.96 });
      gsap.set([topBar, heroMedia, body, eyebrow, title], {
        autoAlpha: 1,
        clearProps: 'transform',
      });
      if (eyebrow) eyebrow.textContent = eyebrowTargetText;
      isTransitioningRef.current = false;
      closeBtnRef.current?.focus({ preventScroll: true });
      return;
    }

    const revealEls = gsap.utils.toArray<HTMLElement>('[data-case-reveal]', body);
    gsap.set(revealEls, { y: 28, autoAlpha: 0, force3D: true });
    if (topBar) gsap.set(topBar, { autoAlpha: 0, y: -12 });

    const runContentChoreography = () => {
      gsap.set(body, { autoAlpha: 1 });

      if (eyebrow) {
        gsap.set(eyebrow, { autoAlpha: 1 });
        gsap.to(eyebrow, {
          duration: 0.65,
          ease: 'none',
          scrambleText: {
            text: eyebrowTargetText,
            chars: SCRAMBLE_CHARS,
            revealDelay: 0.08,
            speed: 0.72,
          },
        });
      }

      if (title) {
        const initTitle = () => {
          splitCtx = gsap.context(() => {
            SplitText.create(title, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              aria: 'auto',
              onSplit: (self) => {
                self.masks.forEach((m) => m.classList.add('editorial-line-mask'));
                gsap.set(title, { autoAlpha: 1 });
                return gsap.from(self.lines, {
                  yPercent: 110,
                  rotateZ: 0.8,
                  duration: 0.85,
                  stagger: 0.08,
                  ease: 'power4.out',
                  clearProps: 'transform',
                });
              },
            });
          }, title);
        };
        if (document.fonts?.ready) {
          document.fonts.ready.then(initTitle);
        } else {
          initTitle();
        }
      }

      if (topBar) {
        gsap.to(topBar, {
          autoAlpha: 1,
          y: 0,
          duration: 0.45,
          ease: 'power3.out',
        });
      }

      if (revealEls.length > 0) {
        gsap.to(revealEls, {
          y: 0,
          autoAlpha: 1,
          stagger: 0.06,
          duration: 0.65,
          ease: 'power3.out',
          force3D: true,
        });
      }
    };

    if (doSpatialFlip && sourceEl) {
      const sourceRadius = window.getComputedStyle(sourceEl).borderTopLeftRadius || '24px';
      const srcRect = sourceEl.getBoundingClientRect();

      gsap.set(backdrop, { opacity: 0 });
      Flip.fit(heroMedia, sourceEl, { scale: false });
      gsap.set(heroMedia, { borderRadius: sourceRadius });
      if (heroImg && srcRect.width > 0) {
        gsap.set(heroImg, { scale: 1.04 });
      }

      const state = Flip.getState(heroMedia, { props: 'borderRadius' });
      gsap.set(heroMedia, { clearProps: 'transform,width,height,left,top', borderRadius: '28px' });
      if (heroImg) gsap.set(heroImg, { scale: 1 });

      openTl = gsap.timeline({
        onComplete: () => {
          isTransitioningRef.current = false;
          runContentChoreography();
          closeBtnRef.current?.focus({ preventScroll: true });
        },
      });

      openTl.to(backdrop, { opacity: 0.96, duration: 0.45, ease: 'power2.out' }, 0);
      openTl.add(
        Flip.from(state, {
          duration: 0.78,
          ease: 'power4.inOut',
          absolute: true,
          nested: true,
        }),
        0,
      );
    } else {
      gsap.set(backdrop, { opacity: 0 });
      gsap.set(heroMedia, { autoAlpha: 0, scale: 0.96, force3D: true });

      openTl = gsap.timeline({
        onComplete: () => {
          isTransitioningRef.current = false;
          runContentChoreography();
          closeBtnRef.current?.focus({ preventScroll: true });
        },
      });

      openTl
        .to(backdrop, { opacity: 0.96, duration: 0.25, ease: 'power2.out' }, 0)
        .to(heroMedia, { autoAlpha: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, 0);
    }

    return () => {
      openTl?.kill();
      splitCtx?.revert();
    };
  }, [activeCaseStudy]);

  const handleClose = useCallback(() => {
    const current = activeStudyRef.current;
    if (!current || isTransitioningRef.current) return;

    const backdrop = backdropRef.current;
    const scrollContainer = scrollContainerRef.current;
    const topBar = topBarRef.current;
    const heroMedia = heroMediaRef.current;
    const body = bodyRef.current;
    const { sourceEl, triggerEl } = current;

    if (!backdrop || !scrollContainer || !heroMedia || !body) {
      clearCaseStudy();
      return;
    }

    isTransitioningRef.current = true;
    playFlipTransition(false);

    const finishClose = () => {
      isTransitioningRef.current = false;
      clearCaseStudy();
      requestAnimationFrame(() => {
        triggerEl?.focus({ preventScroll: true });
      });
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      finishClose();
      return;
    }

    const doSpatialFlip = Boolean(sourceEl && sourceEl.isConnected && canUseSpatialFlip());

    const runReverse = () => {
      if (doSpatialFlip && sourceEl) {
        const sourceRadius = window.getComputedStyle(sourceEl).borderTopLeftRadius || '24px';
        const state = Flip.getState(heroMedia, { props: 'borderRadius' });

        Flip.fit(heroMedia, sourceEl, { scale: false });
        gsap.set(heroMedia, { borderRadius: sourceRadius });

        const closeTl = gsap.timeline({ onComplete: finishClose });
        closeTl.to([topBar, body], { autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, 0);
        closeTl.add(
          Flip.from(state, {
            duration: 0.62,
            ease: 'power3.inOut',
            absolute: true,
            nested: true,
          }),
          0.08,
        );
        closeTl.to(backdrop, { opacity: 0, duration: 0.52, ease: 'power2.inOut' }, 0.14);
      } else {
        const closeTl = gsap.timeline({ onComplete: finishClose });
        closeTl
          .to([topBar, body, heroMedia], {
            autoAlpha: 0,
            scale: 0.96,
            duration: 0.24,
            ease: 'power2.in',
          }, 0)
          .to(backdrop, { opacity: 0, duration: 0.24, ease: 'power2.in' }, 0);
      }
    };

    if (scrollContainer.scrollTop > 4) {
      gsap.to(scrollContainer, {
        scrollTop: 0,
        duration: 0.25,
        ease: 'power2.out',
        onComplete: runReverse,
      });
    } else {
      runReverse();
    }
  }, [clearCaseStudy, playFlipTransition]);

  useEffect(() => {
    if (!activeCaseStudy) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-command-palette="open"]')) return;
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCaseStudy, handleClose]);

  if (!activeCaseStudy) return null;

  const { project, imageSrc } = activeCaseStudy;
  const indexNumber = project.id.replace(/\D+/g, '').padStart(2, '0') || '01';
  const roleLabel = project.hackathon?.role || 'Full-Stack Architect';
  const architectureType = project.hackathon
    ? `${project.hackathon.name} Build`
    : 'Production System';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} — Case Study`}
      className="fixed inset-0 z-[80]"
    >
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="fixed inset-0 bg-[#050507] opacity-0 pointer-events-none"
      />

      <div
        ref={scrollContainerRef}
        data-lenis-prevent
        className="fixed inset-0 overflow-y-auto overscroll-contain"
      >
        <div
          ref={topBarRef}
          className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#050507]/75 backdrop-blur-md opacity-0 invisible"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
            <span
              style={{ fontVariantNumeric: 'tabular-nums' }}
              className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em] text-white/60 truncate"
            >
              // ARCHIVES / {project.title.toUpperCase()}
            </span>

            <div className="flex items-center gap-2.5 flex-shrink-0">
              {project.live && (
                <LiquidGlass
                  as="a"
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  shape="pill"
                  refraction="none"
                  className="hidden sm:flex rounded-full px-4 py-2 text-xs font-body text-white/90 items-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" /> Live Demo <ArrowUpRight className="w-3.5 h-3.5" />
                </LiquidGlass>
              )}
              {project.github && (
                <LiquidGlass
                  as="a"
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  shape="pill"
                  refraction="none"
                  className="hidden sm:flex rounded-full px-4 py-2 text-xs font-body text-white/85 items-center gap-1.5 cursor-pointer"
                >
                  <Github className="w-3.5 h-3.5" /> GitHub
                </LiquidGlass>
              )}
              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label="Close case study"
                className="liquid-glass rounded-full px-4 py-2 text-xs font-mono uppercase tracking-wider text-white flex items-center gap-2 cursor-pointer hover:bg-white/[0.08]"
              >
                <span className="hidden sm:inline">Close [ESC]</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-20">
          <div className="relative w-full aspect-[16/9] sm:h-[52vh] sm:aspect-auto mb-10 sm:mb-14">
            <div
              ref={heroMediaRef}
              className="relative z-40 w-full h-full rounded-[28px] overflow-hidden bg-[#050507]"
              style={{
                border: '1px solid rgba(255, 255, 255, 0.16)',
                boxShadow:
                  'inset 0 1px 1.5px rgba(255, 255, 255, 0.34), inset 0 -1px 1px rgba(255, 255, 255, 0.08), 0 28px 72px rgba(0, 0, 0, 0.78)',
              }}
            >
              <img
                ref={heroImgRef}
                src={imageSrc}
                alt={project.title}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/70 via-transparent to-transparent"
              />
            </div>
          </div>

          <div ref={bodyRef} className="relative z-10 max-w-5xl mx-auto opacity-0 invisible">
            <div className="mb-10 sm:mb-12">
              <span
                ref={eyebrowRef}
                style={{ fontVariantNumeric: 'tabular-nums' }}
                className="section-eyebrow inline-block mb-4 opacity-0 invisible"
              >
                {`// CASE STUDY — ${indexNumber} / ${project.year}`}
              </span>
              <h2
                ref={titleRef}
                className="font-heading italic text-white text-4xl sm:text-6xl md:text-7xl font-display-section mb-4 opacity-0 invisible"
              >
                {project.title}
              </h2>
              <p data-case-reveal className="text-base sm:text-xl text-zinc-300 font-body font-light max-w-[58ch] leading-relaxed prose-pretty">
                {project.tagline} — {project.description}
              </p>
            </div>

            <div
              data-case-reveal
              className="border-y border-white/[0.08] py-6 mb-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              <div className="md:col-span-5 grid grid-cols-3 gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 block mb-1">
                    Role
                  </span>
                  <span className="text-xs sm:text-sm font-body text-white/90">{roleLabel}</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 block mb-1">
                    Timeline
                  </span>
                  <span
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                    className="text-xs sm:text-sm font-mono text-white/90"
                  >
                    {project.year}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 block mb-1">
                    Scope
                  </span>
                  <span className="text-xs sm:text-sm font-body text-white/90">
                    {architectureType}
                  </span>
                </div>
              </div>

              <div className="md:col-span-7 flex flex-wrap gap-2 md:justify-end">
                {project.techStack.map((t) => (
                  <span
                    key={t.name}
                    className="liquid-glass-drop rounded-full px-3 py-1 text-[11px] font-body text-white/90"
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
              <div className="lg:col-span-5 flex flex-col gap-8">
                <div data-case-reveal>
                  <span className="section-eyebrow block mb-3">
                    01 // Problem &amp; Constraints
                  </span>
                  <p className="text-sm text-zinc-300 font-body font-light leading-relaxed max-w-[58ch] prose-pretty">
                    {project.problem}
                  </p>
                </div>

                <div data-case-reveal>
                  <span className="section-eyebrow block mb-3">
                    02 // Outcome &amp; Highlights
                  </span>
                  {project.hackathon && (
                    <div className="liquid-glass rounded-2xl p-4 mb-4 flex items-start gap-3">
                      <Trophy className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-mono uppercase tracking-wider text-white/90">
                          {project.hackathon.award || project.hackathon.name}
                        </p>
                        <p className="text-xs text-[#A1A1AA] font-body mt-0.5">
                          {project.hackathon.organizer} ·{' '}
                          <span className="tabular-nums">
                            {project.hackathon.year}
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                  <ul role="list" className="space-y-2.5">
                    {project.features.slice(0, 4).map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300 font-body font-light leading-relaxed prose-pretty"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/80 flex-shrink-0 mt-1" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col gap-8">
                <div data-case-reveal>
                  <span className="section-eyebrow block mb-3">
                    03 // Solution &amp; Architecture
                  </span>
                  <p className="text-sm sm:text-base text-zinc-200 font-body font-light leading-relaxed max-w-[60ch] prose-pretty mb-4">
                    {project.solution}
                  </p>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] font-body font-light leading-relaxed max-w-[62ch] prose-pretty pl-4 border-l border-white/15">
                    {project.architecture}
                  </p>
                </div>

                <div data-case-reveal>
                  <div className="flex items-center gap-2 mb-3">
                    <Layers className="w-3.5 h-3.5 text-white/45" />
                    <span className="section-eyebrow">
                      04 // Key Engineering Choices
                    </span>
                  </div>
                  <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                    {project.techStack.slice(0, 6).map((item) => (
                      <div
                        key={item.name}
                        className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6"
                      >
                        <span className="text-xs font-mono text-white/90">{item.name}</span>
                        <span className="text-xs font-body font-light text-[#A1A1AA] sm:text-right">
                          {item.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div
              data-case-reveal
              className="mt-14 pt-8 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4"
            >
              <button
                type="button"
                onClick={handleClose}
                className="liquid-glass rounded-full px-5 py-2.5 text-xs font-medium text-white/90 flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Archives
              </button>

              <div className="flex flex-wrap items-center gap-3">
                {project.live && (
                  <LiquidGlass
                    as="a"
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="strong"
                    shape="pill"
                    refraction="none"
                    className="rounded-full px-5 py-2.5 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" /> Live Demo <ArrowUpRight className="w-3.5 h-3.5" />
                  </LiquidGlass>
                )}
                {project.github && (
                  <LiquidGlass
                    as="a"
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    shape="pill"
                    refraction="none"
                    className="rounded-full px-5 py-2.5 text-xs font-medium text-white/85 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Github className="w-3.5 h-3.5" /> Source Code
                  </LiquidGlass>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
