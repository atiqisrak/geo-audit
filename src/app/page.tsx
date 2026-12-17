import { ArrowRight, Check, Download, Eye, FileText, HelpCircle, Lock, ShieldCheck, Terminal, X, Zap } from 'lucide-react';
import { DownloadButton } from '@/components/InstallSteps';
import { ScorePreview } from '@/components/ScorePreview';
import { Platforms } from '@/components/Platforms';
import { SiteFooter } from '@/components/SiteFooter';
import { TopBar } from '@/components/TopBar';
import { HashRedirect } from './HashRedirect';

const ENGINES = [
  { name: 'ChatGPT', logo: '/chatgpt.svg' },
  { name: 'Perplexity', logo: '/perplexity.svg' },
  { name: 'Gemini', logo: '/gemini.svg' },
  { name: 'Claude', logo: '/claude.svg' },
];

// Project photography lives in public/images. Plain <img>: static export, no image optimisation.
const PHOTO = '/images/why-extension.jpg';

const STEP_PHOTOS = [
  ['/images/step-1-click.jpg', 'A fingertip pressing a round black button with a lime ring'],
  ['/images/step-2-see.jpg', 'A printed page with wavy underlines and lime highlighter marks'],
  ['/images/step-3-fix.jpg', 'A clipped checklist with two ticked boxes beside a lime sheet'],
];
const CTA_PHOTO = '/images/cta-ten-seconds.jpg';

const STEPS = [
  ['Click the icon', 'On any page. The extension reads the page, its robots.txt and its llms.txt.'],
  ['See what AI sees', 'AI GEO opens with the score, the weakest sentences and the missing signals highlighted.'],
  ['Copy the fixes', 'Take the generated llms.txt and JSON-LD, or download a GEO-AUDIT.md checklist.'],
];

const TRUST = [
  [Lock, 'Nothing is uploaded', 'The page goes from your tab to the AI GEO tab, browser to browser. No server sees it.'],
  [Eye, 'No tracking, no account', 'No analytics, no sign-in, no API keys. Optional AI prompts use your own key, kept in session storage.'],
  [Terminal, 'Open source (MIT)', 'Read the scoring rules in the repo. The same analyzer powers the web app, the extension and the CLI.'],
] as const;

function IconDot({ children }: { children: React.ReactNode }) {
  return <span className="grid place-items-center w-11 h-11 rounded-full bg-volt text-ink">{children}</span>;
}

export default function Landing() {
  return (
    <div className="bg-white rounded-[22px] lg:rounded-[28px] lg:min-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
      <HashRedirect />
      <TopBar />
      <main id="main" className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-14 pt-10 sm:pt-16 pb-16 flex flex-col gap-20 sm:gap-28">
        <section className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div className="flex flex-col gap-7 items-start">
            <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3.5 py-2 text-[11.5px] font-bold uppercase tracking-[0.08em] m-0">
              <span className="w-2 h-2 rounded-full bg-ink" aria-hidden /> Free · Open source · No account
            </p>
            <h1 className="m-0 text-[44px] sm:text-[72px] leading-[0.98] font-extrabold tracking-[-0.045em]">
              Find out why AI search{' '}
              <span className="bg-[linear-gradient(transparent_62%,#D4F16C_62%)]">skips</span> your page.
            </h1>
            <p className="m-0 text-[17px] sm:text-[19px] leading-relaxed text-soft max-w-[34rem]">
              AI GEO scores how citable any page is to ChatGPT, Perplexity, Gemini and Claude with a transparent 0-100
              rubric, then writes the llms.txt and JSON-LD you are missing.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <DownloadButton label="Get the browser extension" />
              <a href="/audit/" className="btn-outline !h-12 !px-6 !text-[15px] !border-ink hover:!bg-white">
                Audit a page now <ArrowRight size={16} aria-hidden />
              </a>
            </div>
            <p className="m-0 text-[13px] text-muted">Chrome, Edge and Brave. Your page never leaves your browser.</p>
          </div>
          <ScorePreview />
        </section>

        <section aria-label="Supported AI engines" className="-mt-8 border-y border-edge/60 py-5 flex flex-wrap items-center justify-between gap-x-12 gap-y-3">
          <p className="m-0 text-[12px] font-bold tracking-[0.08em] text-soft uppercase">Scored for the engines that answer</p>
          <ul className="m-0 p-0 list-none flex flex-wrap gap-x-10 gap-y-2 text-[20px] sm:text-[22px] font-extrabold tracking-[-0.02em] text-muted">
            {ENGINES.map((e) => (
              <li key={e.name} className="inline-flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={e.logo} alt="" width={26} height={26} className="w-[26px] h-[26px]" />
                {e.name}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="what" className="flex flex-col gap-9">
          <div>
            <p className="eyebrow m-0">The score</p>
            <h2 id="what" className="m-0 mt-3 text-[34px] sm:text-[48px] font-extrabold tracking-[-0.04em] leading-none">
              Four checks, no black box
            </h2>
          </div>
          <ul className="m-0 p-0 list-none grid lg:grid-cols-6 gap-4">
            <li className="lg:col-span-4 rounded-[28px] bg-volt p-7 sm:p-8 flex flex-col gap-5 min-h-[320px] transition-transform hover:-translate-y-0.5">
              <div className="flex items-start justify-between">
                <span className="text-[80px] sm:text-[96px] leading-[0.9] font-extrabold tracking-[-0.05em]">30</span>
                <span className="rounded-full bg-ink text-white px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-wide">Points</span>
              </div>
              <div>
                <h3 className="m-0 text-[24px] font-extrabold tracking-[-0.03em] flex items-center gap-2">
                  <Zap size={22} aria-hidden /> Proof density
                </h3>
                <p className="m-0 mt-2 text-[15px] leading-relaxed max-w-md">
                  Numbers, benchmarks and named customers versus unbacked &quot;world-class, seamless&quot; fluff.
                </p>
              </div>
              <div className="mt-auto grid sm:grid-cols-2 gap-3">
                <p className="m-0 rounded-2xl bg-white/60 px-4 py-3 text-[13.5px] leading-snug">
                  <span className="block text-[11px] font-bold tracking-[0.08em]">SKIPPED</span>
                  <span className="line-through decoration-ink/70">A seamless, world-class experience</span>
                </p>
                <p className="m-0 rounded-2xl bg-ink text-white px-4 py-3 text-[13.5px] leading-snug">
                  <span className="block text-[11px] font-bold tracking-[0.08em] text-volt">QUOTED</span>
                  Cut onboarding from 14 days to 2 for 310 teams
                </p>
              </div>
            </li>
            {[
              { Icon: FileText, pts: 25, t: 'Entity & schema', d: 'Valid JSON-LD and a lead sentence that says what you are, for whom, with what outcome.' },
              { Icon: HelpCircle, pts: 25, t: 'Answer extractability', d: 'Question headings with 30-75 word direct answers, FAQ blocks and comparison tables.' },
            ].map(({ Icon, pts, t, d }) => (
              <li key={t} className="lg:col-span-2 rounded-[28px] bg-mist p-7 flex flex-col gap-4 transition-transform hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <IconDot>
                    <Icon size={20} aria-hidden />
                  </IconDot>
                  <span className="text-[13px] font-bold">{pts} pts</span>
                </div>
                <h3 className="m-0 text-[21px] font-extrabold tracking-[-0.03em]">{t}</h3>
                <p className="m-0 text-[14.5px] leading-relaxed text-soft">{d}</p>
              </li>
            ))}
            <li className="lg:col-span-4 rounded-[28px] bg-ink text-white p-7 sm:p-8 grid sm:grid-cols-2 gap-6 items-center transition-transform hover:-translate-y-0.5">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <IconDot>
                    <ShieldCheck size={20} aria-hidden />
                  </IconDot>
                  <span className="text-[13px] font-bold text-volt">20 pts</span>
                </div>
                <h3 className="m-0 text-[24px] font-extrabold tracking-[-0.03em]">AI crawler readiness</h3>
                <p className="m-0 text-[14.5px] leading-relaxed text-white/75">
                  robots.txt rules for GPTBot, ClaudeBot and PerplexityBot, llms.txt, canonical, title and description.
                </p>
              </div>
              <pre className="m-0 rounded-[18px] bg-white/[0.07] p-5 font-mono text-[12.5px] leading-[1.8] text-white/90 overflow-x-auto" aria-label="Example robots.txt">
{`User-agent: GPTBot
`}<span className="text-volt">{`Allow: /
`}</span>{`User-agent: ClaudeBot
`}<span className="text-volt">{`Allow: /
`}</span>{`User-agent: PerplexityBot
`}<span className="text-volt">{`Allow: /`}</span>
              </pre>
            </li>
          </ul>
        </section>

        <section aria-labelledby="why" className="rounded-[32px] bg-volt p-7 sm:p-12 grid lg:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-4">
            <p className="eyebrow m-0 !text-ink">Why an extension</p>
            <h2 id="why" className="m-0 text-[34px] sm:text-[44px] font-extrabold tracking-[-0.04em] leading-[1.05]">
              Websites block other websites from reading them.
            </h2>
            <p className="m-0 text-[15.5px] leading-relaxed max-w-lg">
              Paste a URL into any web tool and most sites refuse the request. The extension runs inside the page you are
              already looking at, so it reads exactly what you see, including logged-in and JavaScript-rendered pages.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <div className="relative h-44 sm:h-52 rounded-[22px] overflow-hidden bg-mist">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PHOTO}
                alt="A hand holding a translucent lime sheet over a printed web page"
                width={1600}
                height={800}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <p className="absolute left-3 bottom-3 m-0 rounded-full bg-white/90 px-3.5 py-1.5 text-[12.5px] font-bold">
                Reads the page exactly as you see it
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-[13.5px]">
              <div className="rounded-[22px] bg-white/70 p-5">
                <p className="m-0 font-extrabold text-[15px]">Pasting a URL</p>
                <ul className="m-0 mt-3 p-0 list-none flex flex-col gap-2">
                  {['Fails on most sites (CORS)', 'Misses logged-in pages', 'Sees raw HTML, not what renders'].map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <X size={16} className="mt-0.5 shrink-0" aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[22px] bg-ink text-white p-5">
                <p className="m-0 font-extrabold text-[15px] text-volt">The extension</p>
                <ul className="m-0 mt-3 p-0 list-none flex flex-col gap-2">
                  {['Works on any page you can open', 'Includes robots.txt and llms.txt', 'One click, no copy-paste'].map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <Check size={16} className="mt-0.5 shrink-0 text-volt" aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="how" className="flex flex-col gap-9">
          <div>
            <p className="eyebrow m-0">How it works</p>
            <h2 id="how" className="m-0 mt-3 text-[34px] sm:text-[48px] font-extrabold tracking-[-0.04em] leading-none">
              Click, read the score, fix, repeat
            </h2>
          </div>
          <ol className="m-0 p-0 list-none grid md:grid-cols-3 gap-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-[24px] border-[1.5px] border-hair overflow-hidden flex flex-col">
                <div className="relative h-44 bg-mist">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={STEP_PHOTOS[i][0]}
                    alt={STEP_PHOTOS[i][1]}
                    width={1200}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <span className="absolute left-4 top-4 grid place-items-center w-10 h-10 rounded-full bg-ink text-volt font-extrabold" aria-hidden>
                    {i + 1}
                  </span>
                </div>
                <div className="p-6 flex flex-col gap-2">
                  <h3 className="m-0 text-[20px] font-extrabold tracking-[-0.03em]">{t}</h3>
                  <p className="m-0 text-[14.5px] leading-relaxed text-soft">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="platforms" className="flex flex-col gap-9">
          <div>
            <p className="eyebrow m-0">Where it runs</p>
            <h2 id="platforms" className="m-0 mt-3 text-[34px] sm:text-[48px] font-extrabold tracking-[-0.04em] leading-none">
              Your browser, your terminal
            </h2>
          </div>
          <Platforms />
        </section>

        <section aria-labelledby="privacy" className="grid md:grid-cols-3 gap-4 -mt-8">
          <h2 id="privacy" className="sr-only">Privacy</h2>
          {TRUST.map(([Icon, t, d]) => (
            <div key={t} className="rounded-[24px] bg-mist p-6 flex flex-col gap-2.5">
              <Icon size={22} aria-hidden />
              <h3 className="m-0 text-[17px] font-extrabold tracking-[-0.02em]">{t}</h3>
              <p className="m-0 text-[14px] leading-relaxed text-soft">{d}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="cta" className="relative isolate overflow-hidden rounded-[32px] bg-ink text-white p-8 sm:p-14 flex flex-wrap items-center justify-between gap-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={CTA_PHOTO} alt="" width={1600} height={686} loading="lazy" decoding="async" className="absolute inset-0 -z-10 w-full h-full object-cover opacity-30" />
          <div className="flex flex-col gap-4 max-w-xl">
            <h2 id="cta" className="m-0 text-[34px] sm:text-[46px] font-extrabold tracking-[-0.04em] leading-[1.05]">
              Your next audit takes <span className="text-volt">ten seconds.</span>
            </h2>
            <p className="m-0 text-[14px] text-white/70">
              Prefer a terminal?{' '}
              <code className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-volt">npx @atiqisrak/geo-audit https://your-site.com</code>
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <a
              href="/geo-audit-extension.zip"
              download
              className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-full bg-volt text-ink font-extrabold text-[15px] hover:brightness-95 transition"
            >
              <Download size={17} aria-hidden /> Download the extension
            </a>
            <a href="/audit/" className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-full border-[1.5px] border-white font-bold text-[15px] hover:bg-white/10 transition">
              Use the web tool <ArrowRight size={17} aria-hidden />
            </a>
          </div>
          <p className="m-0 w-full text-[13px] text-white/60">
            Or use the <a className="underline font-semibold" href="/bookmarklet/">bookmark</a>. Install steps are on the{' '}
            <a className="underline font-semibold" href="/extension/">extension page</a>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
