import { ArrowRight, BookOpen, Calculator, Lock, ShieldCheck } from 'lucide-react';

interface LandingViewProps {
  onGoogleSignIn: () => void;
  onOpenBlankFormPreview: () => void;
  onOpenDemoShowcase: () => void;
  isSigningIn: boolean;
  authError: string | null;
}

export function LandingView({
  onGoogleSignIn,
  onOpenBlankFormPreview,
  onOpenDemoShowcase,
  isSigningIn,
  authError,
}: LandingViewProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            EduMind AI
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
            <a href="#workflow" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#principles" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Integrity
            </a>
            <a href="#features" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
          </nav>

          <button
            type="button"
            onClick={onGoogleSignIn}
            disabled={isSigningIn}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] rounded-md hover:bg-[#0B3A63] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSigningIn ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-6 pt-12 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#0F4C81] mb-4 tracking-normal">
                Private Academic Analytics · Zero Sample Marks
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.08] mb-5">
                Academic analysis built strictly on your real marks.
              </h1>
              <p className="text-base text-[#475569] leading-relaxed mb-8 max-w-xl">
                Register privately, enter your actual examination results into blank subject fields,
                verify exact percentage calculations, and generate an AI study plan only after your
                real data is submitted.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#991B1B]"
                >
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 mb-5">
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  disabled={isSigningIn}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#0F4C81] text-white text-sm font-semibold rounded-md hover:bg-[#0B3A63] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSigningIn ? 'Connecting...' : 'Sign In with Google'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenBlankFormPreview}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white text-[#0F172A] border border-[#CBD5E1] text-sm font-medium rounded-md hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Try Blank Form
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                <span>No pre-filled marks</span>
                <span aria-hidden="true">·</span>
                <span>Edit scores anytime</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenDemoShowcase}
                  className="text-[#0F4C81] font-medium hover:underline cursor-pointer"
                >
                  Preview Sample Report
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[420px] rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#E2E8F0]">
                <img
                  src="/src/assets/images/hero_study_desk_1797684500695.jpg"
                  alt="Sunlit student study desk with open mathematics textbook, handwritten geometry notebook, fountain pen, and wooden ruler"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column Strip Below Hero */}
          <div
            id="principles"
            className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-[#E2E8F0] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0] bg-white"
          >
            <div className="p-6">
              <ShieldCheck className="w-5 h-5 text-[#0F4C81] mb-3" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#0F172A] mb-1">Blank Input Enforcement</h2>
              <p className="text-xs text-[#475569] leading-relaxed">
                Every subject marks field starts empty. No placeholder scores or invented history.
              </p>
            </div>
            <div className="p-6">
              <Calculator className="w-5 h-5 text-[#0F4C81] mb-3" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#0F172A] mb-1">Verified Arithmetic</h2>
              <p className="text-xs text-[#475569] leading-relaxed">
                Decimal-ready validation blocks negative, zero-total, or over-limit entries before calculating.
              </p>
            </div>
            <div className="p-6">
              <Lock className="w-5 h-5 text-[#0F4C81] mb-3" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#0F172A] mb-1">Private Student Vault</h2>
              <p className="text-xs text-[#475569] leading-relaxed">
                Each student account stores marks, reports, and tutor chats privately under their own ID.
              </p>
            </div>
            <div className="p-6">
              <BookOpen className="w-5 h-5 text-[#0F4C81] mb-3" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#0F172A] mb-1">Real Data Gating</h2>
              <p className="text-xs text-[#475569] leading-relaxed">
                AI analysis runs strictly after you submit valid scores and study targets.
              </p>
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflow" className="max-w-6xl mx-auto px-6 py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A] mb-3">
              From blank record to focused study plan
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Every new student completes a guided academic setup before entering the dashboard so
              every metric and recommendation reflects reality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t border-[#CBD5E1] pt-5">
              <p className="font-mono text-xs text-[#0F4C81] mb-2 tabular-nums">01</p>
              <h3 className="text-lg font-semibold text-[#0F172A] mb-2">Profile & Subjects</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Select your class, education board, academic session, and the exact subjects you study.
                Add custom subjects anytime.
              </p>
            </div>
            <div className="border-t border-[#CBD5E1] pt-5">
              <p className="font-mono text-xs text-[#0F4C81] mb-2 tabular-nums">02</p>
              <h3 className="text-lg font-semibold text-[#0F172A] mb-2">Marks & Calculations</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Enter Half Yearly, Annual, or Unit Test marks separately per subject. Percentages
                update only when entries pass validation.
              </p>
            </div>
            <div className="border-t border-[#CBD5E1] pt-5">
              <p className="font-mono text-xs text-[#0F4C81] mb-2 tabular-nums">03</p>
              <h3 className="text-lg font-semibold text-[#0F172A] mb-2">Goals & AI Analysis</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Share difficult chapters, daily study hours, and target percentage to generate a
                personalized roadmap and interactive tutor.
              </p>
            </div>
          </div>
        </section>

        {/* Architectural Banner */}
        <section id="features" className="max-w-6xl mx-auto px-6 pb-20">
          <div className="relative rounded-lg overflow-hidden border border-[#E2E8F0] aspect-[16/9] md:aspect-[21/9]">
            <img
              src="/src/assets/images/academic_library_banner_1797684502542.jpg"
              alt="Bright modern university library reading room with pale timber study tables and blue bookshelves"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/40 to-transparent flex items-end">
              <div className="p-6 sm:p-10 max-w-2xl">
                <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-2">
                  Want to inspect the layout before signing in?
                </h2>
                <p className="text-sm text-white/85 mb-5">
                  Open the clearly labeled demonstration report or test the completely blank academic
                  intake form without touching any real student account.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onOpenDemoShowcase}
                    className="px-5 py-2.5 bg-white text-[#0F172A] text-sm font-semibold rounded-md hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Preview Sample Report
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBlankFormPreview}
                    className="px-5 py-2.5 bg-transparent text-white border border-white/60 text-sm font-medium rounded-md hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Blank Form
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>EduMind AI · Verified Academic Records</span>
          <span>Demonstration data is always labeled and never mixed into student profiles.</span>
        </div>
      </footer>
    </div>
  );
}
