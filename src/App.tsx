/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { PageId } from './types';
import { isValidPageId } from './utils/navigation';
import { BackgroundLayer } from './components/BackgroundLayer';
import { Navbar } from './components/Navbar';
import { HeroHome } from './components/HeroHome';
import { Footer } from './components/Footer';
import { StudioProvider, useStudio } from './context/StudioContext';
import { SpotifyPlayerProvider } from './context/SpotifyPlayerContext';
import { AuthModal } from './components/AuthModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { GrootChatWidget } from './components/GrootChatWidget';
import { Toaster } from 'sonner';
import Lenis from 'lenis';

const BookingSessionPage = lazy(() => import('./components/BookingSessionPage').then(m => ({ default: m.BookingSessionPage })));
const AboutPage = lazy(() => import('./components/AboutPage').then(m => ({ default: m.AboutPage })));
const PluginsPage = lazy(() => import('./components/PluginsPage').then(m => ({ default: m.PluginsPage })));
const AudioToolsPage = lazy(() => import('./components/AudioToolsPage').then(m => ({ default: m.AudioToolsPage })));
const ClientAccountPage = lazy(() => import('./components/ClientAccountPage').then(m => ({ default: m.ClientAccountPage })));
const TheGodCypherPage = lazy(() => import('./components/TheGodCypherPage').then(m => ({ default: m.TheGodCypherPage })));
const MasterDashboard = lazy(() => import('./components/MasterDashboard').then(m => ({ default: m.MasterDashboard })));
const LegalPage = lazy(() => import('./components/LegalPage').then(m => ({ default: m.LegalPage })));

const Logo3D = lazy(() => import('./components/Logo3D').then(m => ({ default: m.Logo3D })));

const RouteFallback = () => (
  <div className="flex-1 flex items-center justify-center min-h-[55vh] p-8">
    <div className="flex flex-col items-center gap-3">
      <Suspense fallback={<div className="w-36 h-36" />}>
        <Logo3D size="sm" spinSpeed={2.6} />
      </Suspense>
      <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-amber-400">
        Caricamento 171 Studio...
      </span>
    </div>
  </div>
);

function MainApp() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [hasEnteredSite, setHasEnteredSite] = useState(false);
  const [selectedPluginId, setSelectedPluginId] = useState<string | null>(null);
  const [isMasterDashboardOpen, setIsMasterDashboardOpen] = useState(false);
  const scrollProgressRef = useRef<HTMLDivElement | null>(null);
  const { isMaster } = useStudio();
  const showShellChrome = currentPage !== 'home' || hasEnteredSite || isMasterDashboardOpen;

  // Lightweight scroll progress fallback only when CSS animation-timeline: scroll() is unsupported
  useEffect(() => {
    if (!showShellChrome) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline', 'scroll()')) return;

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const el = scrollProgressRef.current;
      if (!el) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      el.style.setProperty('--scroll-progress', String(progress));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [showShellChrome]);

  // Dynamic SEO document.title per active view
  useEffect(() => {
    const titles: Record<PageId, string> = {
      home: '171 Studio Messina | Studio di Registrazione, Mix & Master e Plugin Audio',
      'prenota-sessione': 'Prenota Sessione a Messina | 171 Studio Recording, Mix & Master',
      'plugin-innovation': '171PluginInnovation | 4 Plugin Audio Freeware VST3 & AU',
      'the-god-cypher': 'The God Cypher | Album Ufficiale 171 Studio Messina',
      'strumenti-online': 'Key & BPM Finder Online Gratis | 171 Studio Audio Tools',
      'chi-siamo': 'Studio & Gear Locker Messina | 171 Studio',
      'il-mio-account': 'Il Mio Account Artista | 171 Studio',
      'privacy-termini': 'Privacy Policy & Termini e Condizioni | 171 Studio',
    };
    document.title = titles[currentPage] || titles.home;
  }, [currentPage]);

  // Smooth scroll (Lenis) respecting prefers-reduced-motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Sync with URL hash for browser history & direct links (including Waves-style dedicated plugin pages)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'master-dashboard' && isMaster) {
        setIsMasterDashboardOpen(true);
      } else if (hash.startsWith('plugin/')) {
        const pId = hash.replace('plugin/', '');
        setIsMasterDashboardOpen(false);
        setCurrentPage('plugin-innovation');
        setSelectedPluginId(pId);
      } else if (hash.startsWith('plugin-') && hash !== 'plugin-innovation') {
        setIsMasterDashboardOpen(false);
        setCurrentPage('plugin-innovation');
        setSelectedPluginId(hash);
      } else if (isValidPageId(hash)) {
        setIsMasterDashboardOpen(false);
        setCurrentPage(hash);
        if (hash !== 'plugin-innovation') {
          setSelectedPluginId(null);
        }
      } else if (!hash) {
        setIsMasterDashboardOpen(false);
        setCurrentPage('home');
        setSelectedPluginId(null);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isMaster]);

  const navigateTo = (page: PageId, pluginId?: string | null) => {
    const applyRouteUpdate = () => {
      setIsMasterDashboardOpen(false);
      setCurrentPage(page);
      if (page === 'plugin-innovation' && pluginId) {
        setSelectedPluginId(pluginId);
        window.location.hash = `plugin/${pluginId}`;
      } else {
        setSelectedPluginId(null);
        window.location.hash = page === 'home' ? '' : page;
      }
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (!prefersReducedMotion && typeof docWithVT.startViewTransition === 'function') {
      docWithVT.startViewTransition(() => {
        flushSync(applyRouteUpdate);
      });
    } else {
      applyRouteUpdate();
    }

    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const openMasterDashboard = () => {
    setIsMasterDashboardOpen(true);
    window.location.hash = 'master-dashboard';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeMasterDashboard = () => {
    setIsMasterDashboardOpen(false);
    setHasEnteredSite(true);
    window.location.hash = currentPage === 'home' ? '' : currentPage;
  };

  const renderActivePage = () => {
    if (isMasterDashboardOpen) {
      return <MasterDashboard onClose={closeMasterDashboard} />;
    }

    switch (currentPage) {
      case 'home':
        return (
          <HeroHome
            onNavigate={navigateTo}
            hasEntered={hasEnteredSite}
            onEnterSite={() => setHasEnteredSite(true)}
          />
        );
      case 'the-god-cypher':
        return <TheGodCypherPage onNavigate={navigateTo} />;
      case 'prenota-sessione':
        return <BookingSessionPage onNavigate={navigateTo} />;
      case 'chi-siamo':
        return <AboutPage onNavigate={navigateTo} />;
      case 'plugin-innovation':
        return (
          <PluginsPage 
            onNavigate={navigateTo} 
            selectedPluginId={selectedPluginId}
            onSelectPlugin={(id) => {
              setSelectedPluginId(id);
              if (id) {
                window.location.hash = `plugin/${id}`;
              } else {
                window.location.hash = 'plugin-innovation';
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        );
      case 'strumenti-online':
        return <AudioToolsPage onNavigate={navigateTo} />;
      case 'il-mio-account':
        return <ClientAccountPage onNavigate={navigateTo} />;
      case 'privacy-termini':
        return <LegalPage onNavigate={navigateTo} />;
      default:
        return <HeroHome onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-neutral-950 text-white selection:bg-amber-400 selection:text-black">
      {/* Persistent Background Layer using user's image */}
      <BackgroundLayer currentPage={currentPage} />

      {/* 2026 CSS Scroll Progress Bar */}
      {showShellChrome && (
        <div ref={scrollProgressRef} className="studio-scroll-progress" aria-hidden="true" />
      )}

      {/* Main Top Header & Navigation (hidden on initial landing gate) */}
      {showShellChrome && (
        <Navbar 
          currentPage={currentPage} 
          onNavigate={navigateTo}
          onOpenMasterDashboard={openMasterDashboard}
          selectedPluginId={selectedPluginId}
          autoPlaySpotify={hasEnteredSite && currentPage === 'home'}
        />
      )}

      {/* Dynamic Page Views or Master Dashboard with Motion Transitions & On-Demand Lazy Loading */}
      <main className={`flex-1 flex flex-col ${showShellChrome ? 'pb-12' : ''}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={
              isMasterDashboardOpen
                ? 'master-dashboard'
                : currentPage === 'plugin-innovation' && selectedPluginId
                ? `plugin-${selectedPluginId}`
                : currentPage
            }
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col"
          >
            <Suspense fallback={<RouteFallback />}>
              {renderActivePage()}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer (hidden on initial landing gate) */}
      {showShellChrome && !isMasterDashboardOpen && (
        <Footer currentPage={currentPage} onNavigate={navigateTo} />
      )}

      {/* User Login & Register Modal */}
      <AuthModal />

      {/* GDPR Cookie Consent Banner & Preferences */}
      <CookieConsentBanner />

      {/* Live AI Helper Groot + Direct Escalation to Igor */}
      {showShellChrome && !isMasterDashboardOpen && (
        <GrootChatWidget onNavigate={navigateTo} />
      )}

      {/* Professional Toast Notifications (emilkowalski/sonner) */}
      <Toaster theme="dark" position="bottom-right" richColors closeButton />
    </div>
  );
}

export default function App() {
  return (
    <StudioProvider>
      <SpotifyPlayerProvider>
        <MainApp />
      </SpotifyPlayerProvider>
    </StudioProvider>
  );
}
