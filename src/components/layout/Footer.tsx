import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <h3 className="font-display text-lg font-bold mb-3">
              COS<span className="text-white/40">WAVE</span>
            </h3>
            <p className="text-sm text-white/40 leading-relaxed">
              The creative platform for Sri Lanka's cosplay community. Build, showcase, collaborate.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/45 mb-4">Navigate</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/explore', label: 'Explore' },
                { to: '/portfolio', label: 'Portfolio' },
                { to: '/events', label: 'Events' },
                { to: '/studio', label: 'Cosplay Studio' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-white/40 hover:text-white transition-colors duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/45 mb-4">Features</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/projects', label: 'Projects' },
                { to: '/studio', label: 'AI Studio' },
                { to: '/search', label: 'Search' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-white/40 hover:text-white transition-colors duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Community */}
          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/45 mb-4">Community</h4>
            <ul className="space-y-2.5">
              <li><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="text-sm text-white/40 hover:text-white transition-colors duration-300">Instagram</a></li>
              <li><a href="https://x.com/" target="_blank" rel="noreferrer" className="text-sm text-white/40 hover:text-white transition-colors duration-300">Twitter/X</a></li>
              <li><a href="https://discord.com/" target="_blank" rel="noreferrer" className="text-sm text-white/40 hover:text-white transition-colors duration-300">Discord</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} CosWave. All rights reserved.
          </p>
          <p className="text-xs text-white/30 font-mono">
            v1.0.0
          </p>
        </div>
      </div>
    </footer>
  );
}
