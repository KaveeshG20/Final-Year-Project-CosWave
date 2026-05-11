import { Link } from 'react-router-dom';

export default function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden -mt-16" style={{ height: '100dvh', minHeight: '100vh' }}>

      {/* ── Background Video - right 85% ── */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute top-0 right-0 h-full object-cover"
        style={{ borderRadius: 0, willChange: 'transform', width: '80%', objectPosition: 'center 30%' }}
      >
        <source
          src="/10.mp4"
          type="video/mp4"
        />
      </video>

      {/* ── Overlay: seam blend + top + bottom fades ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 33%, rgba(0,0,0,0.9) 42%, rgba(0,0,0,0.65) 54%, rgba(0,0,0,0.25) 68%, transparent 82%), linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.08) 20%, transparent 38%), linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.95) 20%, rgba(0,0,0,0.8) 40%, rgba(0,0,0,0.4) 58%, transparent 75%)',
        }}
      />

      {/* ── Content - left-anchored inside dark zone ── */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end">
        <div className="px-8 sm:px-14 lg:px-20 pb-14 sm:pb-18 lg:pb-24" style={{ maxWidth: '58vw' }}>

          {/* Platform label */}
          <div className="flex items-center gap-3 mb-6">
            <span className="w-8 h-px bg-white/25" />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/45">
              Sri Lanka's Cosplay Platform
            </span>
          </div>

          <div className="flex items-end gap-10 lg:gap-14">

            {/* Left: headline + sub-copy + CTAs */}
            <div className="flex-1">
              <h1 className="font-display font-bold leading-[0.88] tracking-tight mb-8
                text-[clamp(3.2rem,7.5vw,7.5rem)]">
                CREATE.<br />
                <span
                  className="text-transparent"
                  style={{ WebkitTextStroke: '1px rgba(255,255,255,0.35)' }}
                >
                  SHOWCASE.
                </span><br />
                COLLABORATE.
              </h1>

              <p className="text-white/60 text-base sm:text-lg max-w-sm mb-9 leading-relaxed">
                Build cosplay projects, share your portfolio, discover events, and connect with
                Sri Lanka's creative cosplay community.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/register"
                  className="bg-white text-black px-7 py-3.5 font-display text-sm font-semibold tracking-wide hover:bg-transparent hover:text-white border border-white transition-all"
                >
                  Join CosWave
                </Link>
                <Link
                  to="/explore"
                  className="border border-white/30 text-white px-7 py-3.5 font-display text-sm font-medium tracking-wide hover:border-white hover:bg-white/10 transition-all"
                >
                  Explore Creators
                </Link>
                
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Stats box: positioned on right side ── */}
      <div className="absolute bottom-20 right-6 sm:right-10 lg:right-16 z-20 hidden lg:flex flex-col divide-y divide-white/10 border border-white/10 backdrop-blur-sm bg-white/4 px-8 py-6 min-w-[160px]">
        {[
          { value: '2,400+', label: 'Creators' },
          { value: '8,100+', label: 'Portfolio Items' },
          { value: '340+', label: 'Events' },
        ].map((s) => (
          <div key={s.label} className="py-4 first:pt-0 last:pb-0">
            <p className="font-display text-2xl lg:text-3xl font-bold text-white leading-none">{s.value}</p>
            <p className="text-white/40 text-[10px] font-mono tracking-[0.2em] uppercase mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── Scroll indicator: double chevron ── */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-0.5">
        <svg width="18" height="10" viewBox="0 0 18 10" fill="none"
          className="text-white/25 animate-[bounce_1.6s_ease-in-out_infinite]">
          <path d="M2 2L9 8L16 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <svg width="18" height="10" viewBox="0 0 18 10" fill="none"
          className="text-white/55 animate-[bounce_1.6s_ease-in-out_0.15s_infinite]">
          <path d="M2 2L9 8L16 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

    </section>
  );
}
