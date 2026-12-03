import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  FolderKanban,
  Globe,
  Link2,
  QrCode,
  ShieldCheck,
  Sparkles,
  Tags,
  Zap,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import Logo from '../assets/Logo';

const FEATURES = [
  {
    icon: Link2,
    title: 'Instant URL Shortening',
    description: 'Turn lengthy tracking URLs into clean, collision-free Base62 short links in milliseconds.',
  },
  {
    icon: Sparkles,
    title: 'Custom Branded Aliases',
    description: 'Create memorable custom slugs like /spring-launch that build trust and lift click-through rates.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Click Analytics',
    description: 'Track clicks over time, estimated unique visitors, devices, browsers, countries, and referrers.',
  },
  {
    icon: QrCode,
    title: 'Dynamic QR Code Studio',
    description: 'Generate high-resolution, color-customized PNG QR codes tied directly to any shortened link.',
  },
  {
    icon: FolderKanban,
    title: 'Campaign Management',
    description: 'Group multi-channel links into dedicated campaigns to measure collective launch performance.',
  },
  {
    icon: Tags,
    title: 'Flexible Tag Organization',
    description: 'Categorize links with color-coded tags for fast filtering across teams and workflows.',
  },
];

const FAQS = [
  {
    q: 'How does Clipo generate unique short links?',
    a: 'Every automatic link uses a cryptographically random Base62 generator backed by unique database constraints, while custom aliases are validated and checked for availability in real time.',
  },
  {
    q: 'Can I customize QR codes for print and packaging?',
    a: 'Yes. Select any shortened link in your workspace, customize foreground and background hex colors, preview it instantly, and download crisp PNG assets generated via ZXing.',
  },
  {
    q: 'How does Clipo protect visitor privacy in analytics?',
    a: 'Clipo avoids storing raw visitor IP addresses. Instead, a salted one-way SHA-256 hash estimates unique visitors while preserving accurate device, browser, and referrer insights.',
  },
  {
    q: 'Can I disable or set expiration dates on short links?',
    a: 'Yes. You can pause or re-enable any link at any time, update its destination URL, or schedule an automatic expiration timestamp.',
  },
];

export default function LandingPage() {
  const [demoUrl, setDemoUrl] = useState('https://yourcompany.com/blog/2026-product-roadmap?utm_source=newsletter');
  const [demoAlias, setDemoAlias] = useState('roadmap-26');
  const [demoResult, setDemoResult] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    if (!demoUrl.trim()) return;
    const slug = demoAlias.trim().replace(/[^a-zA-Z0-9_-]/g, '') || 'aB92xK';
    const shortBase = import.meta.env.VITE_SHORT_BASE_URL || 'http://localhost:8080';
    setDemoResult({
      shortUrl: `${shortBase}/${slug}`,
      originalUrl: demoUrl.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033]">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="pt-14 pb-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[#635BFF] text-xs font-semibold">
              <Zap className="w-3.5 h-3.5" />
              Built for modern marketing &amp; product teams
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#172033] leading-[1.15]">
              Shorten links, brand your reach, and measure every click.
            </h1>
            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
              Clipo transforms long URLs into memorable short links, scannable QR codes, and actionable
              campaign analytics—all from one fast, privacy-first workspace.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/register"
                className="h-11 px-6 inline-flex items-center gap-2 rounded-xl bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="h-11 px-6 inline-flex items-center justify-center rounded-xl bg-white border border-[#E5E7EB] hover:bg-[#F8FAFC] text-[#172033] text-sm font-semibold transition-colors"
              >
                Explore Features
              </a>
            </div>

            {/* Interactive Short URL Demonstration */}
            <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-3">
                Interactive Short Link Preview
              </p>
              <form onSubmit={handleDemoSubmit} className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="Paste your long URL..."
                    aria-label="Demo long URL"
                    className="flex-1 h-10 px-3.5 text-sm bg-white border border-[#E5E7EB] rounded-lg focus-ring"
                  />
                  <input
                    type="text"
                    value={demoAlias}
                    onChange={(e) => setDemoAlias(e.target.value)}
                    placeholder="Custom alias"
                    aria-label="Demo custom alias"
                    className="sm:w-36 h-10 px-3.5 text-sm bg-white border border-[#E5E7EB] rounded-lg focus-ring"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg bg-[#3867E8] hover:bg-[#2F58CC] text-white text-sm font-medium shrink-0 transition-colors"
                  >
                    Preview Link
                  </button>
                </div>
              </form>
              {demoResult && (
                <div className="mt-3 p-3 rounded-xl bg-white border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-[#64748B]">Preview short link format:</p>
                    <p className="text-sm font-semibold text-[#635BFF] truncate">{demoResult.shortUrl}</p>
                  </div>
                  <Link
                    to="/register"
                    className="text-xs font-semibold text-[#172033] hover:text-[#635BFF] whitespace-nowrap"
                  >
                    Create free account to activate &rarr;
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Product Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white shadow-elevated overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                </div>
                <span className="text-xs font-medium text-[#64748B]">Clipo Analytics Workspace</span>
                <span className="text-[11px] font-medium text-[#635BFF] bg-indigo-50 px-2 py-0.5 rounded-full">
                  Live Workspace
                </span>
              </div>
              <div className="p-5 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Total Links', val: '128' },
                    { label: 'Total Clicks', val: '48,920' },
                    { label: 'Active Links', val: '119' },
                    { label: 'Clicks Today', val: '1,420' },
                  ].map((item) => (
                    <div key={item.label} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
                      <p className="text-[11px] text-[#64748B] font-medium">{item.label}</p>
                      <p className="text-lg font-bold text-[#172033] mt-0.5">{item.val}</p>
                    </div>
                  ))}
                </div>

                {/* Stylized SVG Chart Preview */}
                <div className="p-4 rounded-xl border border-[#E5E7EB] bg-white">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#172033]">Click Performance (Sample Preview)</span>
                    <span className="text-xs text-[#16A34A] font-medium">+24.8% vs prior period</span>
                  </div>
                  <svg viewBox="0 0 400 110" className="w-full h-28">
                    <defs>
                      <linearGradient id="heroPreviewGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#635BFF" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#635BFF" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 90 Q 50 75, 85 82 T 165 55 T 245 45 T 325 22 T 400 14 L 400 110 L 0 110 Z"
                      fill="url(#heroPreviewGrad)"
                    />
                    <path
                      d="M0 90 Q 50 75, 85 82 T 165 55 T 245 45 T 325 22 T 400 14"
                      fill="none"
                      stroke="#635BFF"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="space-y-2">
                  {[
                    { code: '/spring-launch', dest: 'product.acme.io/spring-2026', clicks: '12,840' },
                    { code: '/pricing-guide', dest: 'acme.io/enterprise-plans', clicks: '8,312' },
                  ].map((row) => (
                    <div
                      key={row.code}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#635BFF]">{row.code}</p>
                        <p className="text-[#64748B] truncate">{row.dest}</p>
                      </div>
                      <span className="font-semibold text-[#172033] shrink-0">{row.clicks} clicks</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033]">
              Everything you need to manage links at scale
            </h2>
            <p className="mt-3 text-[#64748B] text-base">
              Purpose-built tools for link creation, campaign attribution, QR asset distribution, and
              privacy-friendly analytics.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="card-surface p-6 hover:border-[#635BFF]/40 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#635BFF]" />
                </div>
                <h3 className="text-base font-semibold text-[#172033]">{title}</h3>
                <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033]">How Clipo Works</h2>
            <p className="mt-3 text-[#64748B]">Go from raw URL to tracked campaign link in three steps.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Paste your long URL',
                desc: 'Enter any valid HTTP or HTTPS destination URL, add a title, or pick an expiration schedule.',
              },
              {
                step: '02',
                title: 'Generate your short link',
                desc: 'Get an instant Base62 code or customize your own branded alias and matching PNG QR code.',
              },
              {
                step: '03',
                title: 'Share and track performance',
                desc: 'Distribute across campaigns and watch real-time clicks, devices, browsers, and referrers.',
              },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB]">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#635BFF] text-white text-sm font-bold">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#172033]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Benefits & Analytics Preview */}
      <section id="analytics-preview" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033]">
              Built for reliability, speed, and security
            </h2>
            <p className="text-[#64748B] leading-relaxed">
              Backed by Spring Boot, MySQL, optional Redis caching, and strict URL protocol validation,
              Clipo keeps redirects fast while protecting your audience.
            </p>
            <ul className="space-y-3 pt-2">
              {[
                'Strict HTTP/HTTPS validation blocks unsafe redirect targets',
                'Salted SHA-256 visitor hashing estimates unique visitors without storing raw IPs',
                'Role-scoped JWT authentication & BCrypt password protection',
                'Instant link pause, edit, and expiration controls',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-[#172033]">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card-surface p-5 space-y-2">
              <ShieldCheck className="w-6 h-6 text-[#635BFF]" />
              <h3 className="font-semibold text-[#172033]">Safe Redirection</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Every short link resolves via validated database mappings with zero open-redirect parameters.
              </p>
            </div>
            <div className="card-surface p-5 space-y-2">
              <Globe className="w-6 h-6 text-[#3867E8]" />
              <h3 className="font-semibold text-[#172033]">Channel Attribution</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                See which referrers, devices, and browsers drive engagement across 24h, 7d, 30d, or custom windows.
              </p>
            </div>
            <div className="card-surface p-5 space-y-2 sm:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-[#172033]">Ready to launch your workspace?</h3>
                  <p className="text-xs text-[#64748B] mt-0.5">Create an account in under 30 seconds.</p>
                </div>
                <Link
                  to="/register"
                  className="h-10 px-4 inline-flex items-center rounded-lg bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-medium shrink-0"
                >
                  Start Free
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E5E7EB]">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={item.q} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-semibold text-[#172033]"
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#64748B] leading-relaxed">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] border-t border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#64748B]">
            <a href="#features" className="hover:text-[#172033]">Features</a>
            <a href="#how-it-works" className="hover:text-[#172033]">How It Works</a>
            <a href="#faq" className="hover:text-[#172033]">FAQ</a>
            <Link to="/login" className="hover:text-[#172033]">Sign In</Link>
            <Link to="/register" className="hover:text-[#172033]">Get Started</Link>
          </div>
          <p className="text-xs text-[#64748B]">&copy; {new Date().getFullYear()} Clipo Platform</p>
        </div>
      </footer>
    </div>
  );
}
