import { LogoMark, LogoWord } from './Logo';

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-2.5">
          <LogoMark className="w-7" shine={false} />
          <LogoWord className="w-20" />
        </div>
        <p>© {new Date().getFullYear()} Vanta+ by OQVANTA</p>
      </div>
    </footer>
  );
}
