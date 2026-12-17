import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, Shield, Radio, User, LogOut, LogIn, ChevronDown, ChevronsDown, ChevronUp, Sparkles, Eye } from 'lucide-react';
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
    { id: 'strumenti-online', label: 'Strumenti' },
    { id: 'the-god-cypher', label: 'The God Cypher', badge: 'ALBUM' },
    { id: 'chi-siamo', label: 'Studio' },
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
      {/* Main Single-Row Architectural Header */}
      <nav 
        className={`relative px-4 sm:px-8 py-2.5 transition-[background-color,border-color,box-shadow] duration-300 ${
          isScrolled
            ? 'bg-[#0A0A0B]/95 border-b border-amber-500/20 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.65)]'
            : 'bg-[#0A0A0B]/85 border-b border-white/10 backdrop-blur-md shadow-none'
        }`}
        aria-label="Navigazione principale"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Brand Logo with 171 emblem */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg p-0.5 cursor-pointer"
            aria-label="Torna alla Home di 171 Studio"
          >
            <div className="relative w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-lg bg-[#111113] border border-white/10 group-hover:border-amber-500/50 group-hover:scale-105 p-1 flex items-center justify-center transition-[border-color,transform] duration-200 overflow-hidden shrink-0">
              <img
                src={getAssetUrl('/assets/aistudio/171_logo_standalone.png')}
                alt="171 Logo"
                className="w-full h-full object-contain relative z-10"
              />
            </div>
            <div className="flex items-center">
              <span className="font-heading font-bold text-sm sm:text-base tracking-wider text-white group-hover:text-amber-400 transition-colors leading-none">
                171 <span className="text-amber-400">STUDIO</span>
              </span>
            </div>
          </button>

          {/* Flat Architectural Navigation Links */}
          <div 
            ref={islandContainerRef}
            className="hidden lg:flex items-center gap-1"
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
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-heading font-semibold tracking-wide transition-[color,background-color,transform] duration-200 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'text-white bg-white/[0.08]'
                      : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                  aria-expanded={item.id === 'plugin-innovation' ? isPluginsMegaMenuOpen : undefined}
                  aria-haspopup={item.id === 'plugin-innovation' ? 'true' : undefined}
                  role="menuitem"
                >
                  <span>{item.label}</span>
                  {item.id === 'plugin-innovation' && (
                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isPluginsMegaMenuOpen ? 'rotate-180 text-amber-400' : 'text-neutral-500'}`} />
                  )}
                  {item.badge && (
                    <span className="px-1.5 py-0.5 text-[9px] rounded font-mono font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/25">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-3 right-3 h-[2px] bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.65)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right actions: Master Dashboard + Account/Auth + Audio visualizer + Booking CTA */}
          <div className="hidden sm:flex items-center gap-2">
            {/* Master Dashboard access button */}
            {isMaster && onOpenMasterDashboard && (
              <button
                type="button"
                onClick={onOpenMasterDashboard}
                className="px-2.5 py-1.5 rounded-lg bg-[#111113] hover:bg-amber-500/15 border border-amber-500/40 hover:border-amber-400 text-amber-400 font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-[color,background-color,border-color,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
                title="Pannello di Amministrazione Master"
              >
                <Shield className="w-3 h-3 text-amber-400" />
                <span className="font-bold">CMS</span>
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleNavClick('il-mio-account')}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-[color,background-color,border-color,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer ${
                    currentPage === 'il-mio-account'
                      ? 'bg-amber-500 text-[#0A0A0B] border-amber-400 font-bold'
                      : 'bg-[#111113] hover:bg-white/[0.06] text-neutral-200 border-white/10'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden xl:inline">{currentUser.name}</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-white/[0.04] border border-transparent hover:border-white/10 transition-[color,background-color,border-color,transform] duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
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
                className="px-3 py-1.5 rounded-lg bg-[#111113] hover:bg-white/[0.06] border border-white/10 hover:border-white/20 text-neutral-200 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-[color,background-color,border-color,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-400" />
                <span>Accedi</span>
              </button>
            )}

            <div className="hidden lg:block">
              <AudioVisualizer interactive={true} instanceId="desktop-navbar" autoPlay={autoPlaySpotify} />
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('prenota-sessione')}
              className="whitespace-nowrap px-4 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#0A0A0B] font-heading font-bold text-xs tracking-wide transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:scale-[0.98] hover:shadow-[0_4px_16px_rgba(245,158,11,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
            >
              Prenota Ora
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-1.5 lg:hidden">
            {isMaster && onOpenMasterDashboard && (
              <button
                type="button"
                onClick={onOpenMasterDashboard}
                className="p-1.5 px-2 rounded-lg bg-[#F59E0B] text-[#0A0A0B] font-bold text-[11px] font-mono"
                title="Master Dashboard"
              >
                CMS
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-[#111113] border border-white/10 text-neutral-300 hover:text-white hover:border-amber-500/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              aria-label={mobileMenuOpen ? 'Chiudi menu' : 'Apri menu di navigazione'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

        </div>

        {/* Architectural Plugins Mega-Menu Dropdown */}
        {isPluginsMegaMenuOpen && (
          <div 
            ref={pluginsMenuContainerRef}
            onMouseEnter={handlePluginsMenuEnter}
            onMouseLeave={handlePluginsMenuLeave}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[95vw] max-w-6xl bg-[#111113]/98 border border-white/10 rounded-xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-200 z-50 text-white"
            role="menu"
          >
            {/* Top Header of Mega-Menu */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-white/10">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="font-heading font-bold text-sm uppercase tracking-wider text-amber-400">
                    171PluginInnovation • Suite Audio DSP
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-neutral-300 border border-white/10">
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
                className="px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#0A0A0B] font-heading font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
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
                className="p-4 rounded-lg bg-[#0A0A0B] hover:bg-white/[0.03] border border-white/10 hover:border-amber-500/40 transition-colors cursor-pointer group flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-sm text-white group-hover:text-amber-400 transition-colors">171 RealTune</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">UPDATE v2.2.1</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">DISPONIBILE</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-light mt-1">Pitch Correction real-time a latenza zero, architettura WSOLA &amp; Cue Mix CMF</p>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold mt-1.5 inline-block">v2.2.1 • Win (.ZIP 19.20 MB) • macOS (.ZIP 8.67 MB)</span>
                </div>
                <span className="text-neutral-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all text-sm mt-1">→</span>
              </div>

              {/* 171 EasyVoice */}
              <div 
                onClick={() => handleNavClick('plugin-innovation', 'plugin-easyvoice')}
                className="p-4 rounded-lg bg-[#0A0A0B] hover:bg-white/[0.03] border border-white/10 hover:border-amber-500/40 transition-colors cursor-pointer group flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-sm text-white group-hover:text-amber-400 transition-colors">171 EasyVoice</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">MAJOR UPDATE v3.2.1</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">DISPONIBILE</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-light mt-1">All-in-One Vocal Channel Strip (1176 FET + LA-2A Opto, 8 Preamp Analogici, SSL 4000 EQ)</p>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold mt-1.5 inline-block">v3.2.1 • Win (.ZIP 35.19 MB) • macOS (.ZIP 506 KB)</span>
                </div>
                <span className="text-neutral-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all text-sm mt-1">→</span>
              </div>

              {/* 171 CleanReso */}
              <div 
                onClick={() => handleNavClick('plugin-innovation', 'plugin-cleanreso')}
                className="p-4 rounded-lg bg-[#0A0A0B] hover:bg-white/[0.03] border border-white/10 hover:border-amber-500/40 transition-colors cursor-pointer group flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-sm text-white group-hover:text-amber-400 transition-colors">171 CleanReso</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">GOLD MASTER v2.3.0</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">DISPONIBILE</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-light mt-1">32 Filtri SVF Zero-Delay Feedback dinamici, Anti-Hollowing &amp; ascolto Delta</p>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold mt-1.5 inline-block">v2.3.0 • Win (.ZIP 11.66 MB) • macOS (.ZIP 21.05 MB)</span>
                </div>
                <span className="text-neutral-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all text-sm mt-1">→</span>
              </div>

              {/* 171 PerfectPre */}
              <div 
                onClick={() => handleNavClick('plugin-innovation', 'plugin-perfectpre')}
                className="p-4 rounded-lg bg-[#0A0A0B] hover:bg-white/[0.03] border border-white/10 hover:border-amber-500/40 transition-colors cursor-pointer group flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-sm text-white group-hover:text-amber-400 transition-colors">171 PerfectPre</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">GOLD MASTER v2.2.0</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">DISPONIBILE</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-light mt-1">Preamplificatore valvolare/analogico console con Baxandall ed Air Band fino a 40 kHz</p>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold mt-1.5 inline-block">v2.2.0 • Win (.ZIP 18.56 MB) • macOS (.ZIP 8.18 MB)</span>
                </div>
                <span className="text-neutral-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all text-sm mt-1">→</span>
              </div>
            </div>

            {/* Bottom Spec Footer */}
            <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono text-neutral-400">
              <span className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero latenza (0.0 ms), elaborazione interna 64-bit float e massima stabilità su FL Studio, Ableton Live, Logic Pro, Pro Tools e Cubase.</span>
              </span>
              <button
                type="button"
                onClick={() => handleNavClick('plugin-innovation', null)}
                className="text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer"
              >
                Apri Pagina Catalogo Completo →
              </button>
            </div>
          </div>
        )}

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div 
            className="lg:hidden mt-3 pt-3 border-t border-white/10 flex flex-col gap-2 pb-2 animate-in fade-in slide-in-from-top-2 duration-200"
            role="menu"
          >
            {navItems.map((item) => {
              const isActive = currentPage === item.id;

              return (
                <React.Fragment key={item.id}>
                <div
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/[0.06] text-white border border-amber-500/40 font-semibold'
                      : 'text-neutral-300 hover:text-white hover:bg-white/[0.04] border border-transparent'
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
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[9px] font-mono">
                        {item.badge}
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    {item.id === 'plugin-innovation' && (
                      <button 
                        type="button"
                        onClick={() => setMobilePluginsExpanded(!mobilePluginsExpanded)}
                        className="p-1.5 text-amber-400 hover:text-amber-300 rounded-lg bg-[#111113] border border-white/10 cursor-pointer"
                        aria-label="Espandi o comprimi lista plugin"
                      >
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobilePluginsExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                    {isActive && <span className="text-[10px] text-amber-400 font-mono">ATTIVO</span>}
                  </div>
                </div>

                {/* Mobile sub-items for 171PluginInnovation */}
                {item.id === 'plugin-innovation' && mobilePluginsExpanded && (
                  <div className="pl-3 pr-2 py-2 space-y-1.5 bg-[#111113] rounded-lg border border-white/10 my-1 animate-in fade-in duration-200">
                    <button
                      type="button"
                      onClick={() => handleNavClick('plugin-innovation', null)}
                      className="w-full text-left py-1.5 px-2 text-xs font-mono font-bold text-amber-400 flex items-center justify-between"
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
                        className="w-full text-left py-1.5 px-2 text-xs font-mono text-neutral-300 hover:text-amber-300 flex items-center justify-between rounded hover:bg-white/[0.04]"
                      >
                        <span>{subp.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#0A0A0B] border border-white/10 text-neutral-400 font-bold">{subp.tag}</span>
                      </button>
                    ))}
                  </div>
                )}
                </React.Fragment>
              );
            })}

            {/* Auth / Master in mobile menu */}
            <div className="pt-2 mt-1 border-t border-white/10 flex flex-col gap-2">
              {currentUser ? (
                <div className="flex items-center justify-between px-2 py-1 text-xs font-mono">
                  <span className="text-neutral-300">Connesso: <strong>{currentUser.name}</strong></span>
                  <button onClick={logout} className="text-red-400 font-bold">Esci</button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); openAuthModal('Accedi per prenotare o scaricare'); }}
                  className="w-full py-2.5 rounded-lg bg-[#111113] text-amber-400 border border-white/10 text-xs font-mono uppercase"
                >
                  Accedi / Registrati
                </button>
              )}

              {isMaster && onOpenMasterDashboard && (
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onOpenMasterDashboard(); }}
                  className="w-full py-2.5 rounded-lg bg-[#F59E0B] text-[#0A0A0B] font-bold text-xs font-mono uppercase"
                >
                  Apri Dashboard Master
                </button>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between">
              <AudioVisualizer interactive={true} instanceId="mobile-navbar" />
              <button
                type="button"
                onClick={() => handleNavClick('prenota-sessione')}
                className="px-4 py-2 rounded-lg bg-[#F59E0B] text-[#0A0A0B] font-bold text-xs tracking-wider uppercase"
              >
                Prenota
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
