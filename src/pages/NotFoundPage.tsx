import { Link, useNavigate } from 'react-router-dom';
import PageWrapper from '../components/layout/PageWrapper';
import SectionWrapper from '../components/layout/SectionWrapper';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <PageWrapper>
      <SectionWrapper>
        <div className="min-h-[70vh] flex flex-col items-center justify-center text-center relative overflow-hidden">
          {/* Ghost watermark */}
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] sm:text-[28rem] font-display font-black text-white/[0.03] leading-none select-none pointer-events-none">
            404
          </span>

          <div className="relative z-10">
            <h1 className="font-display text-8xl sm:text-[10rem] font-black leading-none mb-6">404</h1>

            <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4 text-center">Page Not Found</p>

            <p className="text-white/50 text-lg mb-10">This page doesn't exist in the cosplay multiverse.</p>

            <div className="flex items-center justify-center gap-4">
              <Link
                to="/"
                className="bg-white text-black px-8 py-3.5 font-display text-sm font-semibold tracking-wide hover:bg-transparent hover:text-white border border-white rounded-lg transition-all duration-300"
              >
                Back to Home
              </Link>
              <button
                onClick={() => navigate(-1)}
                className="text-white/70 hover:text-white transition-colors font-display text-sm tracking-wide"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </SectionWrapper>
    </PageWrapper>
  );
}
