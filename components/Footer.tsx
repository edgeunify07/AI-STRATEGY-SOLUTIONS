export default function Footer() {
  return (
    <footer className="border-t border-white/10 py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold">
            AI Strategy <span className="text-gradient">Solutions</span>
          </p>
          <p className="mt-2 text-xs text-white/45">
            © {new Date().getFullYear()} AI Strategy Solutions. All rights reserved.
          </p>
        </div>
        <div className="flex flex-wrap gap-7 text-xs text-white/55">
          <a href="#services" className="hover:text-white">Services</a>
          <a href="#workflow" className="hover:text-white">How it works</a>
          <a href="#about" className="hover:text-white">About</a>
          <a href="#work" className="hover:text-white">Work</a>
          <a href="/privacy" className="hover:text-white">Privacy</a>
          <a href="/terms" className="hover:text-white">Terms</a>
        </div>
      </div>
    </footer>
  );
}
