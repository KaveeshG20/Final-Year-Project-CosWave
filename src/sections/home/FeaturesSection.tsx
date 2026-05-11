import { useState } from 'react';
import { Link } from 'react-router-dom';
import SectionWrapper from '../../components/layout/SectionWrapper';

const features = [
  {
    title: 'Portfolio Showcase',
    description: 'Share your costumes, props, makeup, and photography with the community.',
    image: '/images/1 (1).jpg',
    size: 'col-span-1 row-span-1',
    path: '/portfolio',
  },
  {
    title: '3D Preview',
    description: 'Explore cosplay props and armor in interactive 3D with color customization.',
    image: '/images/1 (4).jpg',
    size: 'col-span-1 lg:col-span-2 row-span-2',
    path: '/studio/3d',
  },
  {
    title: 'Project Management',
    description: 'Plan cosplay builds with task boards, deadlines, and team collaboration.',
    image: '/images/1 (2).jpg',
    size: 'col-span-1 row-span-1',
    path: '/projects',
  },
  {
    title: 'AI Recommendations',
    description: 'Get material and technique suggestions powered by AI for your cosplay builds.',
    image: '/images/1 (3).jpg',
    size: 'col-span-1 row-span-1',
    path: '/ai',
  },
  {
    title: 'Event Discovery',
    description: 'Find cosplay events, workshops, and meetups happening across Sri Lanka.',
    image: '/images/1 (5).jpg',
    size: 'col-span-1 row-span-1',
    path: '/events',
  },
  {
    title: 'Collaboration',
    description: 'Team up with other creators on group projects with role-based access.',
    image: '/images/1 (6).jpg',
    size: 'col-span-1 row-span-1',
    path: '/projects',
  },
  {
    title: 'Resource Library',
    description: 'Access tutorials, guides, and templates from experienced cosplay creators.',
    image: '/images/1 (7).jpg',
    size: 'col-span-1 row-span-1',
    path: '/explore',
  },
  {
    title: 'Community Forum',
    description: 'Connect with fellow cosplayers, ask questions, and share your progress.',
    image: '/images/1 (8).jpg',
    size: 'col-span-1 row-span-1',
    path: '/explore',
  },
  {
    title: 'Progress Tracking',
    description: 'Monitor your cosplay journey with detailed build progress and achievement milestones.',
    image: '/images/1 (9).jpg',
    size: 'col-span-1 row-span-1',
    path: '/achievements',
  },
];

export default function FeaturesSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="relative">
      {/* ── Full-bleed Top Dark Cinematic Veil ── */}
      {/* Absolutely positioned, 100vw wide, centred - escapes all container padding */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 left-0 right-0 z-0"
        style={{
          height: '550px',
          background:
            'linear-gradient(180deg, #000000 0%, #0a0415 6%, rgba(15,5,45,0.99) 14%, rgba(35,10,80,0.97) 26%, rgba(60,15,130,0.94) 38%, rgba(90,25,160,0.88) 50%, rgba(110,40,180,0.75) 62%, rgba(130,60,200,0.55) 74%, rgba(150,80,220,0.28) 86%, rgba(170,100,240,0.08) 95%, transparent 100%)',
        }}
      />

    <SectionWrapper className="py-16! sm:py-20! lg:py-28! bg-black!">

      {/* ── Header ── */}
      <div className="relative pt-8 sm:pt-12 lg:pt-20 mb-12 sm:mb-16 lg:mb-20">
        {/* Background text - hidden on mobile */}
        <div className="hidden lg:block absolute -top-8 left-1/2 -translate-x-1/2 font-display font-black text-[10rem] xl:text-[12rem] leading-none text-white/6 select-none pointer-events-none whitespace-nowrap">
          FEATURES
        </div>

        <div className="relative text-center">
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.6)]">
            Everything You Need<br className="hidden sm:block" />
            <span className="text-white/40">to Create</span>
          </h2>
        </div>
      </div>

      {/* ── Features Grid (Masonry Layout) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 auto-rows-max">
        {features.map((feature, index) => {
          const isTall = feature.size.includes('row-span-2');
          const isWide = feature.size.includes('lg:col-span-2');

          return (
            <Link
              key={feature.title}
              to={feature.path}
              className={`group relative overflow-hidden cursor-pointer transition-all duration-500 ${feature.size}`}
              style={{
                minHeight: isTall ? '500px' : isWide ? '360px' : '380px',
              }}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {/* Card */}
              <div className="relative w-full h-full rounded-lg overflow-hidden bg-white transition-all duration-500 group-hover:shadow-2xl">
                {/* Image */}
                <div className="absolute inset-0">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                  />
                </div>

                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent transition-all duration-500 group-hover:via-black/50" />

                {/* Content */}
                <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-7 text-white">
                  {/* Top */}
                  <div />

                  {/* Bottom */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-display font-black text-2xl sm:text-3xl leading-tight text-white mb-3">
                        {feature.title}
                      </h3>
                      <p className="text-sm sm:text-base leading-relaxed text-white/85">
                        {feature.description}
                      </p>
                    </div>

                    {/* CTA */}
                    <div
                      className="flex items-center gap-2.5 text-white/70 transition-all duration-500 pt-4 border-t border-white/10"
                      style={{
                        opacity: activeIndex === index ? 1 : 0,
                        transform: activeIndex === index ? 'translateY(0)' : 'translateY(8px)',
                      }}
                    >
                      <span className="text-xs font-mono tracking-widest uppercase font-medium">
                        Explore
                      </span>
                      <svg
                        className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>

                  {/* Bottom line indicator */}
                  <div
                    className="absolute bottom-0 left-0 h-1 bg-white transition-all duration-700"
                    style={{ width: activeIndex === index ? '100%' : '0%' }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </SectionWrapper>
    </div>
  );
}
