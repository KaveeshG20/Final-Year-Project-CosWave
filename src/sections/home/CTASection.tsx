import { Link } from 'react-router-dom';
import SectionWrapper from '../../components/layout/SectionWrapper';

export default function CTASection() {
  return (
    <SectionWrapper className="!py-24 sm:!py-32 bg-black!">
      <div className="text-center max-w-2xl mx-auto">
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4 text-center">Get Started</p>
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-6 leading-tight">
          Ready to<br />start creating?
        </h2>
        <p className="text-white/50 text-lg mb-10 leading-relaxed">
          Join CosWave and become part of Sri Lanka's growing cosplay community. It's free, it's creative, it's you.
        </p>
        <Link
          to="/register"
          className="inline-block bg-white text-black px-8 py-3.5 font-display text-sm font-semibold tracking-wide hover:bg-transparent hover:text-white border border-white rounded-lg transition-all duration-300"
        >
          Create Your Account
        </Link>
      </div>
    </SectionWrapper>
  );
}
