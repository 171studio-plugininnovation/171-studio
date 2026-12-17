import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, Shield, User, LogOut, LogIn, ChevronDown } from 'lucide-react';
import { PageId } from '../types';
import { AudioVisualizer } from './AudioVisualizer';
import { useStudio } from '../context/StudioContext';
import { getAssetUrl } from '../utils/assetPath';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId, pluginId?: string | null) => void;
  onOpenMasterDashboard?: () => void;
  selectedPluginId?: string | null;
  autoPlaySpotify?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentPage, 
  onNavigate,
  onOpenMasterDashboard,
  autoPlaySpotify = false,
}) => {
  const { currentUser, isMaster, logout, openAuthModal, siteContent, visitorCount, liveOnlineCount } = useStudio();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isIslandOpen, setIsIslandOpen] = useState(false);
  const islandTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const islandContainerRef = useRef<HTMLDivElement | null>(null);

  // Waves Audio Style Mega-Menu Dropdown State
  const [isPluginsMegaMenuOpen, setIsPluginsMegaMenuOpen] = useState(false);
  const [mobilePluginsExpanded, setMobilePluginsExpanded] = useState(false);
  const pluginsMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pluginsMenuContainerRef = useRef<HTMLDivElement | null>(null);

  const handlePluginsMenuEnter = () => {
    if (pluginsMenuTimeoutRef.current) {
      clearTimeout(pluginsMenuTimeoutRef.current);
      pluginsMenuTimeoutRef.current = null;
    }
    setIsPluginsMegaMenuOpen(true);
  };

  const handlePluginsMenuLeave = () => {
    if (pluginsMenuTimeoutRef.current) {
      clearTimeout(pluginsMenuTimeoutRef.current);
    }
    pluginsMenuTimeoutRef.current = setTimeout(() => {
      setIsPluginsMegaMenuOpen(false);
    }, 280);
  };

  interface NavItemDef {
    id: PageId;
    label: string;
    badge?: string;
    lines?: string[];
  }

  const navItems: NavItemDef[] = [
    { id: 'home', label: 'Home' },
    { id: 'plugin-innovation', label: 'Plugin DSP', badge: '4 FREE' },
    { id: 'chi-siamo', label: 'Studio & Gear' },
    { id: 'the-god-cypher', label: 'The God Cypher', badge: 'ALBUM' },
    { id: 'strumenti-online', label: 'Strumenti' },
  ];

  const activeNavItem = navItems.find((item) => item.id === currentPage);

  const handleIslandMouseEnter = () => {
    if (islandTimeoutRef.current) {
      clearTimeout(islandTimeoutRef.current);
      islandTimeoutRef.current = null;
    }
    setIsIslandOpen(true);
  };

  const handleIslandMouseLeave = () => {
    if (islandTimeoutRef.current) {
      clearTimeout(islandTimeoutRef.current);
    }
    islandTimeoutRef.current = setTimeout(() => {
      setIsIslandOpen(false);
    }, 240);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (islandContainerRef.current && !islandContainerRef.current.contains(e.target as Node)) {
        setIsIslandOpen(false);
      }
      if (pluginsMenuContainerRef.current && !pluginsMenuContainerRef.current.contains(e.target as Node)) {
        setIsPluginsMegaMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsIslandOpen(false);
        setIsPluginsMegaMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      if (islandTimeoutRef.current) clearTimeout(islandTimeoutRef.current);
    };
  }, []);

  const handleNavClick = (id: PageId, pluginId?: string | null) => {
    onNavigate(id, pluginId);
    setMobileMenuOpen(false);
    setIsIslandOpen(false);
    setIsPluginsMegaMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* Main Single-Row Control Room Header */}
      <nav 
        className={`relative px-4 sm:px-8 py-2.5 switch-transition border-b border-white/[0.12] ${
          isScrolled
            ? 'bg-[#0A0A0A]/95'
            : 'bg-[#0A0A0A]/90'
        }`}
        aria-label="Navigazione principale"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-1.5 xl:gap-3">
          
          {/* Brand Logo: 171 STUDIO [MESSINA] */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] rounded-sm p-0.5 cursor-pointer switch-transition shrink-0"
            aria-label="Torna alla Home di 171 Studio"
          >
            <div className="relative rounded-sm bg-[#121212] border border-white/[0.12] group-hover:border-[#EDEDEB]/50 px-1.5 py-0.5 flex items-center justify-center switch-transition overflow-hidden shrink-0">
              <img
                src={getAssetUrl('/assets/171-logo-original-light.png')}
                alt="171 Studio"
                className="h-8 w-auto object-contain relative z-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-sm sm:text-base uppercase tracking-[0.14em] text-[#EDEDEB] group-hover:text-[#FF4D00] switch-transition leading-none whitespace-nowrap">
                171 STUDIO
              </span>
              <span className="hidden 2xl:inline font-mono text-[10px] tracking-[0.12em] uppercase text-neutral-400 border border-white/[0.12] bg-[#111111] px-1.5 py-0.5 rounded-sm leading-none whitespace-nowrap">
                [MESSINA]
              </span>
            </div>
          </button>

          {/* Flat Control Room Navigation Links */}
          <div 
            ref={islandContainerRef}
            className="hidden lg:flex items-center gap-1.5 xl:gap-2"
            role="menubar"
          >
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={item.id === 'plugin-innovation' ? handlePluginsMenuEnter : undefined}
                  onClick={() => {
                    if (item.id === 'plugin-innovation') {
                      handleNavClick('plugin-innovation', null);
                      setIsPluginsMegaMenuOpen(false);
                    } else {
                      handleNavClick(item.id);
                      setIsPluginsMegaMenuOpen(false);
                    }
                  }}
                  className={`relative px-2 2xl:px-3 py-1.5 rounded-sm text-[11px] font-mono uppercase tracking-[0.06em] switch-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] cursor-pointer flex items-center gap-1 border whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#EDEDEB] bg-white/[0.06] border-white/[0.14]'
                      : 'text-neutral-400 border-transparent hover:text-[#EDEDEB] hover:bg-white/[0.04]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                  aria-expanded={item.id === 'plugin-innovation' ? isPluginsMegaMenuOpen : undefined}
                  aria-haspopup={item.id === 'plugin-innovation' ? 'true' : undefined}
                  role="menuitem"
                >
                  <span>{item.label}</span>
                  {item.id === 'plugin-innovation' && (
                    <ChevronDown className={`w-3 h-3 transition-transform duration-150 shrink-0 ${isPluginsMegaMenuOpen ? 'rotate-180 text-[#FF4D00]' : 'text-neutral-500'}`} />
                  )}
                  {item.badge && (
                    <span className="hidden 2xl:inline-flex px-1 py-0.5 text-[9px] rounded-sm font-mono font-semibold bg-[#141414] text-neutral-300 border border-white/[0.12] whitespace-nowrap">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#FF4D00]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right actions: Master Dashboard + Account/Auth + Audio visualizer + Booking CTA */}
          <div className="hidden sm:flex items-center gap-1.5 xl:gap-3 shrink-0">
            {/* Master Dashboard access button */}
            {isMaster && onOpenMasterDashboard && (
              <button
                type="button"
                onClick={onOpenMasterDashboard}
                className="px-2.5 xl:px-3 py-1.5 rounded-sm bg-[#121212] hover:bg-[#FF4D00] border border-[#FF4D00]/60 hover:border-[#FF4D00] text-[#FF4D00] hover:text-[#0A0A0A] font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5 switch-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] cursor-pointer whitespace-nowrap shrink-0"
                title="Pannello di Amministrazione Master"
              >
                <Shield className="w-3 h-3 shrink-0" />
                <span className="font-bold">CMS</span>
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('il-mio-account')}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-sm border text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 switch-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] cursor-pointer whitespace-nowrap shrink-0 ${
                    currentPage === 'il-mio-account'
                      ? 'bg-[#EDEDEB] text-[#0A0A0A] border-[#EDEDEB] font-bold'
                      : 'bg-[#121212] hover:bg-white/[0.06] text-[#EDEDEB] border-white/[0.12]'
                  }`}
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden 2xl:inline max-w-[120px] truncate">{currentUser.name}</span>
                  <span className="2xl:hidden">Account</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 rounded-sm text-neutral-400 hover:text-[#E52521] hover:bg-white/[0.04] border border-transparent hover:border-white/[0.12] switch-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] cursor-pointer shrink-0"
                  title="Disconnetti"
                  aria-label="Disconnetti"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('Accedi per gestire prenotazioni, scaricare i plugin e usare il Key & BPM Finder')}
                className="px-2.5 xl:px-3 py-1.5 rounded-sm bg-[#121212] hover:bg-white/[0.06] border border-white/[0.12] hover:border-white/[0.24] text-neutral-300 hover:text-[#EDEDEB] text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 switch-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-[#FF4D00] shrink-0" />
                <span>Accedi</span>
              </button>
            )}

            <div className="hidden lg:block shrink-0">
              <AudioVisualizer interactive={true} instanceId="desktop-navbar" autoPlay={autoPlaySpotify} />
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('prenota-sessione')}
              className="whitespace-nowrap shrink-0 px-2.5 2xl:px-3.5 py-1.5 rounded-sm bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-bold text-xs uppercase tracking-[0.06em] flex items-center gap-2 switch-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-[#E52521] motion-safe:animate-pulse shrink-0" aria-hidden="true" />
              <span className="2xl:hidden">Prenota</span>
              <span className="hidden 2xl:inline">Prenota Sessione</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-1.5 lg:hidden">
            {isMaster && onOpenMasterDashboard && (
              <button
                type="button"
                onClick={onOpenMasterDashboard}
                className="p-1.5 px-2 rounded-sm bg-[#FF4D00] text-[#0A0A0A] font-bold text-[11px] font-mono"
                title="Master Dashboard"
              >
                CMS
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-sm bg-[#121212] border border-white/[0.12] text-neutral-300 hover:text-[#EDEDEB] hover:border-white/[0.28] switch-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00]"
              aria-label={mobileMenuOpen ? 'Chiudi menu' : 'Apri menu di navigazione'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

        </div>

        {/* Control Room Plugins Mega-Menu Dropdown */}
        {isPluginsMegaMenuOpen && (
          <div 
            ref={pluginsMenuContainerRef}
            onMouseEnter={handlePluginsMenuEnter}
            onMouseLeave={handlePluginsMenuLeave}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[95vw] max-w-6xl bg-[#0A0A0A] border border-white/[0.12] rounded-sm p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 duration-150 z-50 text-[#EDEDEB]"
            role="menu"
          >
            {/* Top Header of Mega-Menu */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-white/[0.12]">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#E52521]" />
                  <span className="font-heading font-bold text-sm uppercase tracking-wider text-[#EDEDEB]">
                    171PluginInnovation • Suite Audio DSP
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-[#121212] text-neutral-300 border border-white/[0.12]">
                    VST3 &amp; Standalone 64-bit
                  </span>
                </div>
                <p className="text-xs text-neutral-400 font-mono">
                  Seleziona un plugin per aprire la sua pagina dedicata con scheda tecnica, download diretto e changelog:
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleNavClick('plugin-innovation', null)}
                className="px-4 py-2 rounded-sm bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-bold text-xs uppercase tracking-wider flex items-center gap-2 switch-transition cursor-pointer"
              >
                <span>Vedi Tutti gli {siteContent.plugins.length} Plugin (Catalogo)</span>
                <span>→</span>
              </button>
            </div>

            {/* 4 Core Plugins Grid (Available for Download) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* 171 RealTune */}
              <div 
                onClick={() => handleNavClick('plugin-innovation', 'plugin-realtune')}
                className="p-4 rounded-sm bg-[#111111] hover:bg-white/[0.04] border border-white/[0.12] hover:border-[#FF4D00]/60 switch-transition cursor-pointer group flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-sm text-[#EDEDEB] group-hover:text-[#FF4D00] switch-transition">171 RealTune</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-[#161616] text-neutral-200 border border-white/[0.12]">UPDATE v2.2.1</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">DISPONIBILE</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-light mt-1">Pitch Correction real-time a latenza zero, architettura WSOLA &amp; Cue Mix CMF</p>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold mt-1.5 inline-block">v2.2.1 • Win (.ZIP 19.20 MB) • macOS (.ZIP 8.67 MB)</span>
                </div>
                <span className="text-neutral-500 group-hover:text-[#FF4D00] switch-transition text-sm mt-1">→</span>
              </div>

              {/* 171 EasyVoice */}
              <div 
                onClick={() => handleNavClick('plugin-innovation', 'plugin-easyvoice')}
                className="p-4 rounded-sm bg-[#111111] hover:bg-white/[0.04] border border-white/[0.12] hover:border-[#FF4D00]/60 switch-transition cursor-pointer group flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-sm text-[#EDEDEB] group-hover:text-[#FF4D00] switch-transition">171 EasyVoice</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-[#161616] text-neutral-200 border border-white/[0.12]">MAJOR UPDATE v3.2.1</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">DISPONIBILE</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-light mt-1">All-in-One Vocal Channel Strip (1176 FET + LA-2A Opto, 8 Preamp Analogici, SSL 4000 EQ)</p>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold mt-1.5 inline-block">v3.2.1 • Win (.ZIP 35.19 MB) • macOS (.ZIP 506 KB)</span>
                </div>
                <span className="text-neutral-500 group-hover:text-[#FF4D00] switch-transition text-sm mt-1">→</span>
              </div>

              {/* 171 CleanReso */}
              <div 
                onClick={() => handleNavClick('plugin-innovation', 'plugin-cleanreso')}
                className="p-4 rounded-sm bg-[#111111] hover:bg-white/[0.04] border border-white/[0.12] hover:border-[#FF4D00]/60 switch-transition cursor-pointer group flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-sm text-[#EDEDEB] group-hover:text-[#FF4D00] switch-transition">171 CleanReso</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-[#161616] text-neutral-200 border border-white/[0.12]">GOLD MASTER v2.3.0</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">DISPONIBILE</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-light mt-1">32 Filtri SVF Zero-Delay Feedback dinamici, Anti-Hollowing &amp; ascolto Delta</p>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold mt-1.5 inline-block">v2.3.0 • Win (.ZIP 11.66 MB) • macOS (.ZIP 21.05 MB)</span>
                </div>
                <span className="text-neutral-500 group-hover:text-[#FF4D00] switch-transition text-sm mt-1">→</span>
              </div>

              {/* 171 PerfectPre */}
              <div 
                onClick={() => handleNavClick('plugin-innovation', 'plugin-perfectpre')}
                className="p-4 rounded-sm bg-[#111111] hover:bg-white/[0.04] border border-white/[0.12] hover:border-[#FF4D00]/60 switch-transition cursor-pointer group flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-sm text-[#EDEDEB] group-hover:text-[#FF4D00] switch-transition">171 PerfectPre</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-[#161616] text-neutral-200 border border-white/[0.12]">GOLD MASTER v2.2.0</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">DISPONIBILE</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-light mt-1">Preamplificatore valvolare/analogico console con Baxandall ed Air Band fino a 40 kHz</p>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold mt-1.5 inline-block">v2.2.0 • Win (.ZIP 18.56 MB) • macOS (.ZIP 8.18 MB)</span>
                </div>
                <span className="text-neutral-500 group-hover:text-[#FF4D00] switch-transition text-sm mt-1">→</span>
              </div>
            </div>

            {/* Bottom Spec Footer */}
            <div className="mt-6 pt-4 border-t border-white/[0.12] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono text-neutral-400">
              <span className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero latenza (0.0 ms), elaborazione interna 64-bit float e massima stabilità su FL Studio, Ableton Live, Logic Pro, Pro Tools e Cubase.</span>
              </span>
              <button
                type="button"
                onClick={() => handleNavClick('plugin-innovation', null)}
                className="text-[#EDEDEB] hover:text-[#FF4D00] font-bold underline underline-offset-4 switch-transition cursor-pointer"
              >
                Apri Pagina Catalogo Completo →
              </button>
            </div>
          </div>
        )}

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div 
            className="lg:hidden mt-3 pt-3 border-t border-white/[0.12] flex flex-col gap-2 pb-2 animate-in fade-in slide-in-from-top-2 duration-150"
            role="menu"
          >
            {navItems.map((item) => {
              const isActive = currentPage === item.id;

              return (
                <React.Fragment key={item.id}>
                <div
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-sm text-left text-xs font-mono uppercase tracking-wider switch-transition ${
                    isActive
                      ? 'bg-white/[0.06] text-[#EDEDEB] border border-white/[0.18] font-semibold'
                      : 'text-neutral-300 hover:text-[#EDEDEB] hover:bg-white/[0.04] border border-transparent'
                  }`}
                  role="menuitem"
                >
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className="flex-1 flex items-center gap-2 text-left cursor-pointer"
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 rounded-sm bg-[#141414] text-neutral-300 border border-white/[0.12] text-[9px] font-mono">
                        {item.badge}
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    {item.id === 'plugin-innovation' && (
                      <button 
                        type="button"
                        onClick={() => setMobilePluginsExpanded(!mobilePluginsExpanded)}
                        className="p-1.5 text-neutral-300 hover:text-[#FF4D00] rounded-sm bg-[#121212] border border-white/[0.12] cursor-pointer switch-transition"
                        aria-label="Espandi o comprimi lista plugin"
                      >
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobilePluginsExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                    {isActive && <span className="text-[10px] text-[#FF4D00] font-mono">ATTIVO</span>}
                  </div>
                </div>

                {/* Mobile sub-items for 171PluginInnovation */}
                {item.id === 'plugin-innovation' && mobilePluginsExpanded && (
                  <div className="pl-3 pr-2 py-2 space-y-1.5 bg-[#111111] rounded-sm border border-white/[0.12] my-1 animate-in fade-in duration-150">
                    <button
                      type="button"
                      onClick={() => handleNavClick('plugin-innovation', null)}
                      className="w-full text-left py-1.5 px-2 text-xs font-mono font-bold text-[#FF4D00] flex items-center justify-between"
                    >
                      <span>Catalogo Completo (Tutti i Plugin)</span>
                      <span>→</span>
                    </button>
                    {[
                      { id: 'plugin-realtune', name: '171 RealTune', tag: 'DISPONIBILE v2.2.1' },
                      { id: 'plugin-easyvoice', name: '171 EasyVoice', tag: 'DISPONIBILE v3.2.1' },
                      { id: 'plugin-cleanreso', name: '171 CleanReso', tag: 'DISPONIBILE v2.3.0' },
                      { id: 'plugin-perfectpre', name: '171 PerfectPre', tag: 'DISPONIBILE v2.2.0' },
                    ].map((subp) => (
                      <button
                        key={subp.id}
                        type="button"
                        onClick={() => handleNavClick('plugin-innovation', subp.id)}
                        className="w-full text-left py-1.5 px-2 text-xs font-mono text-neutral-300 hover:text-[#EDEDEB] flex items-center justify-between rounded-sm hover:bg-white/[0.04] switch-transition"
                      >
                        <span>{subp.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-neutral-400 font-bold">{subp.tag}</span>
                      </button>
                    ))}
                  </div>
                )}
                </React.Fragment>
              );
            })}

            {/* Auth / Master in mobile menu */}
            <div className="pt-2 mt-1 border-t border-white/[0.12] flex flex-col gap-2">
              {currentUser ? (
                <div className="flex items-center justify-between px-2 py-1 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => handleNavClick('il-mio-account')}
                    className="text-neutral-300 hover:text-[#EDEDEB] underline underline-offset-4"
                  >
                    Account: <strong>{currentUser.name}</strong>
                  </button>
                  <button onClick={logout} className="text-[#E52521] font-bold">Esci</button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); openAuthModal('Accedi per prenotare o scaricare'); }}
                  className="w-full py-2.5 rounded-sm bg-[#121212] text-[#EDEDEB] hover:bg-white/[0.06] border border-white/[0.12] text-xs font-mono uppercase switch-transition"
                >
                  Accedi / Registrati
                </button>
              )}

              {isMaster && onOpenMasterDashboard && (
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onOpenMasterDashboard(); }}
                  className="w-full py-2.5 rounded-sm bg-[#FF4D00] text-[#0A0A0A] font-bold text-xs font-mono uppercase switch-transition"
                >
                  Apri Dashboard Master
                </button>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between gap-2">
              <AudioVisualizer interactive={true} instanceId="mobile-navbar" />
              <button
                type="button"
                onClick={() => handleNavClick('prenota-sessione')}
                className="px-4 py-2 rounded-sm bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-bold text-xs tracking-wider uppercase flex items-center gap-2 switch-transition"
              >
                <span className="w-2 h-2 rounded-full bg-[#E52521] motion-safe:animate-pulse shrink-0" aria-hidden="true" />
                <span>Prenota una sessione</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
