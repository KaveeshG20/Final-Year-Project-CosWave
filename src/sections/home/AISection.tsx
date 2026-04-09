const VIDEO_CONFIG = {
  src: '/v16.mp4',
  type: 'video/mp4',
} as const;

const CONTENT = {
  label: 'CosWave AI · Live',
  headline: 'Your creative partner in costume craft.',
  description:
    'From character analysis to material selection, our AI studies references, suggests authentic costume combinations, recommends techniques for your skill level, and helps you discover characters that match your style. Transform inspiration into wearable art.',
} as const;

const AI_CAPABILITIES = [
  {
    title: 'Character Analysis',
    description: 'Upload any reference image and get detailed breakdowns of costume elements, materials, and construction techniques.',
  },
  {
    title: 'Material Matching',
    description: 'Intelligent fabric and material recommendations based on your budget, skill level, and desired accuracy.',
  },
  {
    title: 'Build Planning',
    description: 'Step-by-step construction guides tailored to your experience, with time estimates and difficulty ratings.',
  },
  {
    title: 'Style Discovery',
    description: 'Find characters that match your body type, features, and aesthetic preferences from thousands of options.',
  },
];

export default function AISection() {
  return (
    <section className="relative w-full min-h-screen overflow-hidden bg-black">
      {/* ── Video Layer — Contained with larger margins, seamlessly blended ── */}
      <div className="absolute inset-12 sm:inset-16 lg:inset-20">
        {/* Video Element */}
        <video
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={VIDEO_CONFIG.src} type={VIDEO_CONFIG.type} />
        </video>

        {/* Seamless Edge Blend Overlays */}
        {/* Radial vignette from center — lighter in middle */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.75) 75%, rgba(0,0,0,1) 100%)',
          }}
        />

        {/* Top fade — lighter */}
        <div
          className="absolute inset-x-0 top-0 h-1/4 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.5) 50%, transparent 100%)',
          }}
        />

        {/* Bottom fade — lighter */}
        <div
          className="absolute inset-x-0 bottom-0 h-2/5 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 30%, rgba(0,0,0,0.3) 60%, transparent 100%)',
          }}
        />

        {/* Left fade — lighter */}
        <div
          className="absolute inset-y-0 left-0 w-1/4 pointer-events-none"
          style={{
            background: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
          }}
        />

        {/* Right fade — lighter */}
        <div
          className="absolute inset-y-0 right-0 w-1/4 pointer-events-none"
          style={{
            background: 'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
          }}
        />

        {/* Subtle color tint overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, transparent 50%, rgba(6,182,212,0.1) 100%)',
          }}
        />
      </div>

      {/* ── Content Overlay ── */}
      <div
        className="
          relative z-10
          flex min-h-screen flex-col
          items-center justify-center
          px-6
          text-center text-white
        "
      >
        {/* Label with live indicator */}
        <div className="flex items-center gap-2 mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/50">
            {CONTENT.label}
          </p>
        </div>

        {/* Headline */}
        <h2
          className="
            font-display
            text-3xl sm:text-4xl md:text-5xl lg:text-6xl
            font-black tracking-tight
            leading-[1.05]
            mb-5
          "
        >
          Your creative partner
          <br className="hidden sm:block" />
          <span className="text-white/80">in costume craft.</span>
        </h2>

        {/* Description */}
        <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-white/50 mb-12">
          {CONTENT.description}
        </p>

        {/* AI Capabilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl w-full">
          {AI_CAPABILITIES.map((capability, index) => (
            <div
              key={index}
              className="
                group relative p-6 rounded-2xl
                bg-white/[0.03] backdrop-blur-sm
                border border-white/[0.06]
                hover:bg-white/[0.06] hover:border-white/[0.12]
                transition-all duration-300
                text-left
              "
            >
              <div className="absolute top-0 left-6 w-8 h-[2px] bg-gradient-to-r from-violet-500/50 to-cyan-500/50 rounded-full" />
              <h3 className="font-display text-base font-semibold text-white/90 mb-2 mt-2">
                {capability.title}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-white/40 group-hover:text-white/50 transition-colors">
                {capability.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}