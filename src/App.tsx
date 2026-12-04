import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';

gsap.registerPlugin(ScrollTrigger);

const AURORA_BETA4_URL =
  'https://github.com/Alyaanhayat/Aurora-launcher/releases/tag/Beta_4';
const AURORA_BETA3_URL =
  'https://github.com/Alyaanhayat/Aurora-launcher/releases/tag/Beta-3';

type AppCategory = 'foss' | 'proprietary';

interface ApkAsset {
  name: string;
  sizeBytes: number;
  downloadCount: number;
  downloadUrl: string;
}

interface ApkRelease {
  id: string;
  name: string;
  version: string;
  category: AppCategory;
  packageId: string;
  releaseUrl: string;
  githubRepo?: string;
  githubTag?: string;
  minAndroid: string;
  abi: string;
  summary: string;
  notes?: string;
  publishedAt?: string;
  assets: ApkAsset[];
}

const DEFAULT_RELEASES: ApkRelease[] = [
  {
    id: 'aurora-launcher-beta-4',
    name: 'Aurora Launcher',
    version: 'Beta_4',
    category: 'foss',
    packageId: 'com.alyaan.aurora',
    releaseUrl: AURORA_BETA4_URL,
    githubRepo: 'Alyaanhayat/Aurora-launcher',
    githubTag: 'Beta_4',
    minAndroid: 'Android 8.0+',
    abi: 'Universal APK',
    summary:
      'Latest Beta_4 release of Aurora Launcher—a calm, fast Android home screen crafted for clean typography, distraction-free spacing, and responsive one-handed gestures.',
    assets: [],
  },
  {
    id: 'aurora-launcher-beta-3',
    name: 'Aurora Launcher',
    version: 'Beta-3',
    category: 'foss',
    packageId: 'com.alyaan.aurora',
    releaseUrl: AURORA_BETA3_URL,
    githubRepo: 'Alyaanhayat/Aurora-launcher',
    githubTag: 'Beta-3',
    minAndroid: 'Android 8.0+',
    abi: 'Universal APK',
    summary:
      'Previous Beta-3 milestone build of Aurora Launcher with calm twilight styling and one-handed app drawer navigation.',
    assets: [],
  },
];

interface LauncherScreen {
  id: string;
  tabLabel: string;
  title: string;
  sub: string;
  src: string;
  alt: string;
}

const BETA4_SCREENS: LauncherScreen[] = [
  {
    id: 'home',
    tabLabel: 'Home',
    title: 'Minimal Dark Home Screen',
    sub: 'At-a-glance clock, battery, weather, Focus Tasks card, and a frosted bottom dock.',
    src: '/assets/aistudio/IMG_4373_b3f61da8.jpeg',
    alt: 'Aurora Launcher Beta 4 home screen showing 10:49 clock, weather, Focus Tasks card, 2x4 monochrome app grid, and frosted search dock',
  },
  {
    id: 'drawer',
    tabLabel: 'Drawer',
    title: 'App Drawer & App Vault',
    sub: 'Fast A–Y edge scrubber, top app search, grid toggle, and password-protected App Vault.',
    src: '/assets/aistudio/IMG_4375_5d1533b9.jpeg',
    alt: 'Aurora Launcher Beta 4 app drawer showing Search 20 apps bar, 4-column monochrome icons, alphabetical A-Y scrubber, and locked App Vault',
  },
  {
    id: 'shelf',
    tabLabel: 'Shelf',
    title: 'Productivity Shelf',
    sub: 'Quick Controls, Focus Tasks checklist, and Daily Habits & Streaks tracker in one swipe.',
    src: '/assets/aistudio/IMG_4374_a6e9fe6e.jpeg',
    alt: 'Aurora Launcher Beta 4 Productivity Shelf displaying Quick Controls, Focus Tasks checklist, and Daily Habits and Streaks tracker',
  },
  {
    id: 'search',
    tabLabel: 'Search',
    title: 'Universal Search & Math',
    sub: 'Search installed apps, category filters, package names, or evaluate math inline.',
    src: '/assets/aistudio/IMG_4379_4244fae5.jpeg',
    alt: 'Aurora Launcher Beta 4 universal search screen with category filter pills and package ID results',
  },
  {
    id: 'settings',
    tabLabel: 'Settings',
    title: 'Horizon Settings',
    sub: 'Switch Aurora ConFig profiles and tune translucent Horizon glass, wallpaper, and gestures.',
    src: '/assets/aistudio/IMG_4376_84e1441b.jpeg',
    alt: 'Aurora Launcher Beta 4 Settings screen showing Aurora ConFigs switcher and Horizon Flat translucent glass personalization options',
  },
  {
    id: 'icons',
    tabLabel: 'Icons',
    title: 'Icon Shapes & Packs',
    sub: 'Choose Squircle, Circle, Flower, or Star shapes and import custom .zip or .apk icon packs.',
    src: '/assets/aistudio/IMG_4380_0f060d07.jpeg',
    alt: 'Aurora Launcher Beta 4 Icons and app drawer settings with Squircle, Circle, Flower, Star preview and custom icon pack importer',
  },
  {
    id: 'configs',
    tabLabel: 'ConFigs',
    title: 'Portable .config Profiles',
    sub: 'Switch Personal, Work, Gaming, or Minimal Focus setups and export self-contained .config files.',
    src: '/assets/aistudio/IMG_4377_f7bb75d3.jpeg',
    alt: 'Aurora Launcher Beta 4 Aurora ConFigs screen showing profile switcher and portable .config file export and share buttons',
  },
];

const SHOWCASE_STAGES = [
  {
    screenIdx: 0,
    src: BETA4_SCREENS[0].src,
    alt: BETA4_SCREENS[0].alt,
    title: 'Horizon Translucent Glass',
    sub: 'Minimal Dark canvas with live weather, Focus Tasks, and a frosted search dock.',
    tone: 'stage-tone-0',
  },
  {
    screenIdx: 1,
    src: BETA4_SCREENS[1].src,
    alt: BETA4_SCREENS[1].alt,
    title: 'Drawer & App Vault',
    sub: 'A–Y edge index, instant app search, and a password-protected vault for hidden apps.',
    tone: 'stage-tone-1',
  },
  {
    screenIdx: 2,
    src: BETA4_SCREENS[2].src,
    alt: BETA4_SCREENS[2].alt,
    title: 'Productivity Shelf',
    sub: 'Quick toggles, Focus Tasks, and Daily Habits & Streaks built right into the launcher.',
    tone: 'stage-tone-2',
  },
  {
    screenIdx: 6,
    src: BETA4_SCREENS[6].src,
    alt: BETA4_SCREENS[6].alt,
    title: 'Portable .config Profiles',
    sub: 'Swap Personal, Work, or Minimal Focus layouts—or export a .config file between phones.',
    tone: 'stage-tone-3',
  },
];

const STOCK_HOME_SCREEN_SRC =
  '/assets/aistudio/1FE31450-3D55-47EE-A17A-7DB53F4C4476_ff9ce743.png';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'Release binary';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function formatDate(iso?: string): string {
  if (!iso) return 'GitHub Release';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'GitHub Release';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function ResilientImage({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div className={`media-fallback ${className ?? ''}`} role="img" aria-label={alt}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M19.5 7.5A8.5 8.5 0 1 0 24.5 20.5A7 7 0 0 1 19.5 7.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
        <span>{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [heroPreviewIdx, setHeroPreviewIdx] = useState<number>(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);

  const [releases, setReleases] = useState<ApkRelease[]>(DEFAULT_RELEASES);
  const [activeCategory, setActiveCategory] = useState<AppCategory>('foss');
  const [selectedId, setSelectedId] = useState<string>('aurora-launcher-beta-4');
  const [releaseLoading, setReleaseLoading] = useState<boolean>(true);
  const [releaseSyncNote, setReleaseSyncNote] = useState<string>('');
  const [showNotes, setShowNotes] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % BETA4_SCREENS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + BETA4_SCREENS.length) % BETA4_SCREENS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx]);

  // Fetch live GitHub Release metadata for all GitHub-hosted releases
  useEffect(() => {
    const controller = new AbortController();

    async function syncGitHubRelease(release: ApkRelease): Promise<boolean> {
      if (!release.githubRepo || !release.githubTag) return false;
      const res = await fetch(
        `https://api.github.com/repos/${release.githubRepo}/releases/tags/${encodeURIComponent(release.githubTag)}`,
        {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        }
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        body?: string;
        published_at?: string;
        assets?: Array<{
          name: string;
          size: number;
          download_count: number;
          browser_download_url: string;
        }>;
      };

      const apkAssets: ApkAsset[] = (data.assets ?? [])
        .filter((a) => a.name.toLowerCase().endsWith('.apk'))
        .map((a) => ({
          name: a.name,
          sizeBytes: a.size,
          downloadCount: a.download_count,
          downloadUrl: a.browser_download_url,
        }));

      setReleases((prev) =>
        prev.map((item) =>
          item.id === release.id
            ? {
                ...item,
                publishedAt: data.published_at ?? item.publishedAt,
                notes: data.body?.trim() || item.notes,
                assets: apkAssets.length > 0 ? apkAssets : item.assets,
              }
            : item
        )
      );
      return true;
    }

    async function syncAll() {
      const targets = DEFAULT_RELEASES.filter(
        (r) => r.githubRepo && r.githubTag
      );
      const results = await Promise.allSettled(
        targets.map((r) => syncGitHubRelease(r))
      );
      if (!controller.signal.aborted) {
        const anySucceeded = results.some((r) => r.status === 'fulfilled');
        setReleaseSyncNote(
          anySucceeded ? '' : 'Direct GitHub release link ready below.'
        );
        setReleaseLoading(false);
      }
    }

    syncAll();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 10;
      targetRotX = -ny * 7;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 26,
          scale: 0.97,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 100);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const filteredReleases = releases.filter(
    (r) => r.category === activeCategory
  );

  const selectedRelease =
    filteredReleases.find((r) => r.id === selectedId) ??
    filteredReleases[0] ??
    null;

  const primaryDownloadUrl =
    selectedRelease?.assets[0]?.downloadUrl ??
    selectedRelease?.releaseUrl ??
    AURORA_BETA4_URL;

  const latestRelease = releases[0];
  const latestDownloadUrl =
    latestRelease?.assets[0]?.downloadUrl ?? AURORA_BETA4_URL;

  const handleSelectCategory = (category: AppCategory) => {
    setActiveCategory(category);
    setShowNotes(false);
    const firstMatch = releases.find((r) => r.category === category);
    if (firstMatch) {
      setSelectedId(firstMatch.id);
    }
  };

  const copyReleaseLink = async (release: ApkRelease) => {
    const targetUrl =
      release.assets[0]?.downloadUrl ?? release.releaseUrl;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedId(release.id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      // Clipboard unavailable in some sandboxed contexts
    }
  };

  const activePreview = BETA4_SCREENS[heroPreviewIdx];
  const lightboxScreen =
    lightboxIdx !== null ? BETA4_SCREENS[lightboxIdx] : null;

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      {/* Strict 3-Zone Top Bar */}
      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-wordmark">
            Twilight
          </a>

          <nav className="header-nav" aria-label="Primary">
            <a href="#showcase" className="nav-link">
              Showcase
            </a>
            <a href="#compare" className="nav-link">
              Compare
            </a>
            <a href="#architecture" className="nav-link">
              Architecture
            </a>
            <a href="#releases" className="nav-link">
              Releases
            </a>
          </nav>

          <a href="#releases" className="btn btn-primary btn-sm header-cta">
            Download APK
          </a>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-meta">
                <span>Aurora Launcher</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Beta_4</span>
                <span aria-hidden="true">·</span>
                <span>Android APK</span>
              </div>

              <h1 className="hero-title">Clean Android builds, ready to install.</h1>
              <p className="hero-sub">
                Twilight is the release home for my Android APKs, featuring
                Aurora Launcher Beta_4—a quiet, responsive home screen built
                around clear typography and one-handed speed.
              </p>

              <div className="hero-actions">
                <a
                  href={latestDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Download Aurora Beta_4
                </a>
                <a href="#releases" className="btn btn-ghost">
                  All Releases
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="64"
                      y1="64"
                      x2="192"
                      y2="192"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="88 192 192 192 192 88"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>

              <div className="hero-proof-strip">
                <div className="proof-cell">
                  <span className="proof-value tabular-nums">Beta_4</span>
                  <span className="proof-label">Latest release</span>
                </div>
                <div className="proof-cell">
                  <span className="proof-value tabular-nums">8.0+</span>
                  <span className="proof-label">Min Android</span>
                </div>
                <div className="proof-cell">
                  <span className="proof-value tabular-nums">
                    {latestRelease?.assets[0]
                      ? formatBytes(latestRelease.assets[0].sizeBytes)
                      : 'Direct APK'}
                  </span>
                  <span className="proof-label">GitHub verified</span>
                </div>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="device-tilt-wrap"
                ref={tiltWrapRef}
                id="device-tilt-wrap"
              >
                <div className="device-bezel">
                  <button
                    type="button"
                    className="device-screen-trigger"
                    aria-label={`Inspect ${activePreview.title} full size`}
                    onClick={() => setLightboxIdx(heroPreviewIdx)}
                  >
                    <ResilientImage
                      src={activePreview.src}
                      alt={activePreview.alt}
                      className="hero-device-img"
                      fallbackTitle={activePreview.title}
                    />
                  </button>
                </div>
              </div>
              <div className="device-shadow" ref={shadowRef} aria-hidden="true" />

              <div className="hero-screen-caption">
                <span className="hero-screen-title">{activePreview.title}</span>
                <span className="hero-screen-sub">{activePreview.sub}</span>
              </div>

              <div
                className="preview-tabs"
                role="tablist"
                aria-label="Preview Aurora Launcher Beta 4 screenshots"
              >
                {BETA4_SCREENS.map((preview, idx) => (
                  <button
                    key={preview.id}
                    type="button"
                    role="tab"
                    aria-selected={heroPreviewIdx === idx}
                    className={`preview-tab-btn${heroPreviewIdx === idx ? ' is-active' : ''}`}
                    onClick={() => setHeroPreviewIdx(idx)}
                  >
                    {preview.tabLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Stage Real Screenshot Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.title}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame ${stage.tone}${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <div className="showcase-stage-inner container">
                    <div className="showcase-device-slot">
                      <button
                        type="button"
                        className="showcase-phone-frame"
                        aria-label={`Inspect ${stage.title} screenshot`}
                        onClick={() => setLightboxIdx(stage.screenIdx)}
                      >
                        <ResilientImage
                          src={stage.src}
                          alt={stage.alt}
                          className="showcase-phone-img"
                          fallbackTitle={stage.title}
                        />
                      </button>
                    </div>
                  </div>
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Showcase views"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.title}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`View ${i + 1}: ${stage.title}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Stock Grid vs. Real Aurora Beta_4 Comparison Slider */}
        <section id="compare" className="compare-section">
          <div className="container compare-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-stage-bg">
                <div className="compare-phone-bezel">
                  <ResilientImage
                    src={STOCK_HOME_SCREEN_SRC}
                    alt="Standard Android home screen with dense folders, colorful icons, and search bar"
                    className="compare-phone-img"
                    fallbackTitle="Stock Grid"
                  />
                </div>
              </div>

              <div
                className="comparison-layer comparison-after comparison-stage-bg-aurora"
                id="comparison-after"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 360ms var(--ease-out)'
                    : 'none',
                }}
              >
                <div className="compare-phone-bezel">
                  <ResilientImage
                    src={BETA4_SCREENS[0].src}
                    alt={BETA4_SCREENS[0].alt}
                    className="compare-phone-img"
                    fallbackTitle="Aurora Launcher Beta_4"
                  />
                </div>
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare Aurora Launcher Beta_4 and cluttered stock Android grid"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 360ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="176 144 208 176 176 208"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="48"
                      y1="176"
                      x2="208"
                      y2="176"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="80 112 48 80 80 48"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="208"
                      y1="80"
                      x2="48"
                      y2="80"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="compare-copy">
              <span className="section-kicker">Side-by-side layout</span>
              <h2 className="section-title">Calm focus over icon noise.</h2>
              <p className="section-sub">
                Drag across the screen to compare a crowded folder-heavy stock
                home screen against Aurora Launcher Beta_4. Mismatched icons
                and visual clutter step aside for Focus Tasks and a clean
                monochrome dock.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Comparison preset"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Aurora Beta_4
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  Stock Grid
                </button>
              </div>

              <div className="compare-metrics">
                <div className="metric-item">
                  <span className="metric-value tabular-nums">60 fps</span>
                  <span className="metric-label">Gesture cadence</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value tabular-nums">0</span>
                  <span className="metric-label">Ad trackers</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Architecture Bento + Real Beta_4 Screenshots */}
        <section id="architecture" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <span className="section-kicker">Build architecture</span>
              <h2 className="section-title">Built light from the APK up.</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall bento-device-tile reveal-tile">
                <div className="bento-copy-col">
                  <h3 className="bento-title">01. Productivity Shelf &amp; Habits</h3>
                  <p className="bento-sub">
                    Quick device toggles, Focus Tasks checklists, and Daily Habits
                    with streak scoring sit one swipe away in Horizon glass.
                  </p>
                </div>
                <button
                  type="button"
                  className="bento-phone-frame"
                  aria-label="Inspect Productivity Shelf screenshot"
                  onClick={() => setLightboxIdx(2)}
                >
                  <ResilientImage
                    src={BETA4_SCREENS[2].src}
                    alt={BETA4_SCREENS[2].alt}
                    className="bento-phone-img"
                    fallbackTitle="Productivity Shelf"
                  />
                </button>
              </article>

              <article className="bento-tile bento-top bento-device-tile reveal-tile">
                <div className="bento-copy-col">
                  <h3 className="bento-title">02. Icons &amp; Portable ConFigs</h3>
                  <p className="bento-sub">
                    Squircle, Circle, Flower, or Star masks plus custom .zip and
                    .apk packs saved inside shareable .config profiles.
                  </p>
                </div>
                <button
                  type="button"
                  className="bento-phone-frame bento-phone-frame-sm"
                  aria-label="Inspect Icons and app drawer screenshot"
                  onClick={() => setLightboxIdx(5)}
                >
                  <ResilientImage
                    src={BETA4_SCREENS[5].src}
                    alt={BETA4_SCREENS[5].alt}
                    className="bento-phone-img"
                    fallbackTitle="Icon Packs"
                  />
                </button>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">03. Signed Universal APK</h3>
                    <p className="bento-sub">
                      Android 8.0+ · arm64-v8a &amp; armeabi-v7a
                    </p>
                  </div>
                  <span className="spec-inline-meta tabular-nums">Beta_4</span>
                </div>
              </article>
            </div>

            {/* Real Aurora Beta_4 Screenshot Walkthrough */}
            <div className="screens-block">
              <div className="screens-header">
                <div>
                  <span className="section-kicker">On-device captures</span>
                  <h3 className="screens-heading">Inside Aurora Launcher Beta_4</h3>
                </div>
                <p className="screens-lead">
                  Click any screen to inspect full resolution.
                </p>
              </div>

              <div className="screens-grid">
                {BETA4_SCREENS.map((screen, idx) => (
                  <button
                    key={screen.id}
                    type="button"
                    className="screen-card"
                    onClick={() => setLightboxIdx(idx)}
                  >
                    <div className="screen-card-frame">
                      <ResilientImage
                        src={screen.src}
                        alt={screen.alt}
                        className="screen-card-img"
                        fallbackTitle={screen.title}
                      />
                    </div>
                    <div className="screen-card-meta">
                      <span className="screen-card-title">{screen.title}</span>
                      <span className="screen-card-sub">{screen.sub}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: Twilight APK Release Hub */}
        <section id="releases" className="releases-section">
          <div className="container">
            <div className="releases-header-row">
              <div>
                <span className="section-kicker">Twilight Release Hub</span>
                <h2 className="section-title">Download APKs</h2>
              </div>

              <div
                className="segmented-control releases-tabs"
                role="tablist"
                aria-label="App distribution category"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${activeCategory === 'foss' ? ' is-active' : ''}`}
                  aria-selected={activeCategory === 'foss'}
                  onClick={() => handleSelectCategory('foss')}
                >
                  FOSS Apps
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${activeCategory === 'proprietary' ? ' is-active' : ''}`}
                  aria-selected={activeCategory === 'proprietary'}
                  onClick={() => handleSelectCategory('proprietary')}
                >
                  Proprietary Apps
                </button>
              </div>
            </div>

            <div className="releases-layout">
              {/* Featured Selected Release */}
              <article className="release-featured">
                {selectedRelease ? (
                  <>
                    <div className="release-top">
                      <div>
                        <h3 className="release-app-title">
                          {selectedRelease.name}
                        </h3>
                        <div className="release-meta-line">
                          <span className="tabular-nums">
                            {selectedRelease.version}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {selectedRelease.category === 'foss'
                              ? 'FOSS'
                              : 'Proprietary'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{selectedRelease.minAndroid}</span>
                          <span aria-hidden="true">·</span>
                          <span>{selectedRelease.abi}</span>
                          {selectedRelease.publishedAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatDate(selectedRelease.publishedAt)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="release-desc">{selectedRelease.summary}</p>

                    <div className="spec-list">
                      <div className="spec-row">
                        <span className="spec-key">Version tag</span>
                        <span className="spec-val tabular-nums">
                          {selectedRelease.version}
                        </span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Compatibility</span>
                        <span className="spec-val">
                          {selectedRelease.minAndroid} · {selectedRelease.abi}
                        </span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Source repository</span>
                        <span className="spec-val">
                          {selectedRelease.githubRepo ?? 'External release URL'}
                        </span>
                      </div>
                    </div>

                    {releaseLoading && Boolean(selectedRelease.githubRepo) ? (
                      <div className="asset-list">
                        <div className="asset-row">
                          <div className="asset-info">
                            <div className="asset-name">
                              Checking GitHub release assets...
                            </div>
                            <div className="asset-meta">
                              Fetching APK file metadata from{' '}
                              {selectedRelease.githubRepo}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : selectedRelease.assets.length > 0 ? (
                      <div className="asset-list">
                        {selectedRelease.assets.map((asset) => (
                          <div key={asset.name} className="asset-row">
                            <div className="asset-info">
                              <div className="asset-name">{asset.name}</div>
                              <div className="asset-meta tabular-nums">
                                {formatBytes(asset.sizeBytes)} ·{' '}
                                {asset.downloadCount} downloads
                              </div>
                            </div>
                            <a
                              href={asset.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-primary btn-sm"
                            >
                              Download APK
                            </a>
                          </div>
                        ))}
                      </div>
                    ) : (
                      releaseSyncNote && (
                        <p className="release-meta-line">{releaseSyncNote}</p>
                      )
                    )}

                    <div className="release-actions">
                      <a
                        href={primaryDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                      >
                        {selectedRelease.assets.length > 0
                          ? `Download ${selectedRelease.version} APK`
                          : `Get ${selectedRelease.version} on GitHub`}
                      </a>

                      <a
                        href={selectedRelease.releaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost"
                      >
                        GitHub Release Page
                      </a>

                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => copyReleaseLink(selectedRelease)}
                      >
                        {copiedId === selectedRelease.id
                          ? 'Link Copied'
                          : 'Copy Link'}
                      </button>

                      {selectedRelease.notes && (
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => setShowNotes((prev) => !prev)}
                        >
                          {showNotes ? 'Hide Notes' : 'Release Notes'}
                        </button>
                      )}
                    </div>

                    {showNotes && selectedRelease.notes && (
                      <div className="release-notes-box">
                        <h4 className="notes-heading">Release Notes</h4>
                        <div className="notes-body">
                          {selectedRelease.notes}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="release-empty-state">
                    <h3 className="release-app-title">
                      No proprietary APKs published yet
                    </h3>
                    <p className="release-desc">
                      Closed-source Android releases added to Twilight will
                      appear here for direct download.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleSelectCategory('foss')}
                    >
                      Browse FOSS Apps
                    </button>
                  </div>
                )}
              </article>

              {/* Right Column: Catalog + Install Steps */}
              <div className="sidebar-column">
                <div className="catalog-card">
                  <h3 className="card-heading">
                    {activeCategory === 'foss'
                      ? 'FOSS Apps'
                      : 'Proprietary Apps'}
                  </h3>
                  <p className="card-sub">
                    {filteredReleases.length > 0
                      ? 'Select a release to inspect or download.'
                      : 'Releases in this category will appear here.'}
                  </p>

                  {filteredReleases.length > 0 ? (
                    <div className="catalog-list">
                      {filteredReleases.map((item) => {
                        const isSelected = item.id === selectedRelease?.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`catalog-item${isSelected ? ' is-selected' : ''}`}
                            onClick={() => {
                              setSelectedId(item.id);
                              setShowNotes(false);
                            }}
                          >
                            <div>
                              <div className="catalog-item-title">
                                {item.name}
                              </div>
                              <div className="catalog-item-meta tabular-nums">
                                {item.version} · {item.minAndroid}
                              </div>
                            </div>
                            <span className="spec-inline-meta">
                              {isSelected ? 'Selected' : 'View'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="catalog-empty-note">
                      No releases in this tab yet.
                    </p>
                  )}
                </div>

                <div className="install-card">
                  <h3 className="card-heading">How to Install</h3>
                  <ol className="install-steps">
                    <li className="install-step">
                      <span className="step-num tabular-nums">01.</span>
                      <span>
                        Download the APK file directly onto your Android device
                        or transfer it over USB.
                      </span>
                    </li>
                    <li className="install-step">
                      <span className="step-num tabular-nums">02.</span>
                      <span>
                        Open the downloaded file and allow installation from
                        your browser or file manager when prompted.
                      </span>
                    </li>
                    <li className="install-step">
                      <span className="step-num tabular-nums">03.</span>
                      <span>
                        Set Aurora Launcher as your default Home app in Android
                        Settings.
                      </span>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">Twilight</span>
          <span>Android APK Releases</span>
          <div className="footer-right">
            {typeof document !== 'undefined' &&
              !document.documentElement.hasAttribute('data-standalone') && (
                <a
                  href="/twilight.html"
                  download="twilight.html"
                  className="theme-btn"
                >
                  Download HTML
                </a>
              )}
            <button
              type="button"
              className="theme-btn"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? 'Light theme' : 'Dark theme'}
            </button>
            <span className="tabular-nums">© 2026 Twilight</span>
          </div>
        </div>
      </footer>

      {lightboxScreen && lightboxIdx !== null && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxScreen.title}
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox-header">
              <div>
                <h3 className="lightbox-title">{lightboxScreen.title}</h3>
                <p className="lightbox-sub">{lightboxScreen.sub}</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close screenshot preview"
                onClick={() => setLightboxIdx(null)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M18 6L6 18M6 6l12 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="lightbox-stage">
              <button
                type="button"
                className="icon-btn lightbox-nav"
                aria-label="Previous screenshot"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + BETA4_SCREENS.length) %
                      BETA4_SCREENS.length
                  )
                }
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M15 18l-6-6 6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div className="lightbox-phone-wrap">
                <ResilientImage
                  src={lightboxScreen.src}
                  alt={lightboxScreen.alt}
                  className="lightbox-img"
                  fallbackTitle={lightboxScreen.title}
                />
              </div>

              <button
                type="button"
                className="icon-btn lightbox-nav"
                aria-label="Next screenshot"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % BETA4_SCREENS.length)
                }
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M9 18l6-6-6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            <div className="lightbox-footer">
              <span className="tabular-nums">
                {lightboxIdx + 1} / {BETA4_SCREENS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>Aurora Launcher Beta_4</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
