'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { inView } from 'framer-motion';

export type Panel = 'news' | 'forum' | 'games' | 'beta' | 'contact' | 'pilots';
const Panels = dynamic(() => import('./panels'));
const PanelContext = createContext<(name: Panel) => void>(() => {});

export function OpenPanel({
  name,
  className,
  children,
}: {
  name: Panel;
  className?: string;
  children: React.ReactNode;
}) {
  const show = useContext(PanelContext);
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => show(name)}>
      {children}
    </button>
  );
}

function Logo() {
  return (
    <a href="#home" className="logo" aria-label="HYELZOR home">
      <Image src="/art/logo.png" width={231} height={78} alt="HYELZOR" unoptimized />
    </a>
  );
}

function Links({ footer = false }: { footer?: boolean }) {
  return (
    <>
      <OpenPanel name="news">News</OpenPanel>
      <OpenPanel name="forum">Forum</OpenPanel>
      <a href="#universe">About us</a>
      <OpenPanel name="games">Other games</OpenPanel>
      {footer && <OpenPanel name="contact">Contact</OpenPanel>}
    </>
  );
}

function Header() {
  const [expanded, setExpanded] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = header.current!;
    const track = () => el.classList.toggle('scrolled', window.scrollY > 24);
    track();
    window.addEventListener('scroll', track, { passive: true });
    return () => window.removeEventListener('scroll', track);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setExpanded(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpanded(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [expanded]);
  return (
    <header
      className="masthead"
      ref={header}
      onClick={(e) => {
        if (!toggle.current?.contains(e.target as Node)) setExpanded(false);
      }}
    >
      <div className="nav-inner">
        <Logo />
        <button
          type="button"
          ref={toggle}
          className="mobile-toggle"
          aria-expanded={expanded}
          aria-label={expanded ? 'Close navigation' : 'Open navigation'}
          aria-controls="main-nav"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" aria-label="Main" className="top-links" data-expanded={expanded}>
          <Links />
        </nav>
        <OpenPanel name="beta" className="cta beta">
          <span>Join to beta</span>
        </OpenPanel>
      </div>
    </header>
  );
}

// Share the canonical page, never the visitor’s query string or hash.
const subscribe = () => () => {};
const pageUrl = () => encodeURIComponent(location.origin + location.pathname);

function Footer() {
  const page = useSyncExternalStore(subscribe, pageUrl, () => '');
  return (
    <footer className="site-footer">
      <div className="footer-links">
        <Logo />
        <nav aria-label="Footer">
          <Links footer />
        </nav>
        <a href="#home" className="square" aria-label="Back to top">
          <ArrowUp size={20} />
        </a>
      </div>
      <div className="credits">
        <span>© HYELZOR</span>
        <div className="share">
          Share
          <a
            href={'https://twitter.com/intent/tweet?text=HYELZOR&url=' + page}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on X"
          >
            X <ArrowUpRight />
          </a>
          <a
            href={'https://www.reddit.com/submit?title=HYELZOR&url=' + page}
            target="_blank"
            rel="noopener noreferrer"
          >
            Reddit <ArrowUpRight />
          </a>
          <a
            href={'https://www.facebook.com/sharer/sharer.php?u=' + page}
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook <ArrowUpRight />
          </a>
        </div>
      </div>
    </footer>
  );
}

export function Site({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  useEffect(
    () =>
      inView(
        '[data-reveal]',
        (element) => {
          element.classList.add('revealed');
        },
        { margin: '0px 0px -5% 0px' },
      ),
    [],
  );
  return (
    <PanelContext.Provider value={setPanel}>
      <a className="skip-link" href="#universe">
        Skip to game universe
      </a>
      <div className="boot" aria-hidden="true">
        <span>HYELZOR</span>
        <i />
      </div>
      <Header />
      {children}
      <Footer />
      {panel && <Panels panel={panel} close={() => setPanel(null)} />}
    </PanelContext.Provider>
  );
}
