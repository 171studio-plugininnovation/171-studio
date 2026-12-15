import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useStudio } from './StudioContext';

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: any) => void;
    SpotifyIframeApi?: any;
    __spotifyCallbacks?: Array<(IFrameAPI: any) => void>;
    __spotifyIsPlaying?: boolean;
  }
}

interface SpotifyPlayerContextValue {
  isPlaying: boolean;
  isSpotifyReady: boolean;
  spotifyDirectUrl: string;
  togglePlay: () => void;
  ensurePlaying: () => void;
}

const SpotifyPlayerContext = createContext<SpotifyPlayerContextValue | null>(null);

export const useSpotifyPlayer = (): SpotifyPlayerContextValue => {
  const ctx = useContext(SpotifyPlayerContext);
  if (!ctx) {
    throw new Error('useSpotifyPlayer must be used within SpotifyPlayerProvider');
  }
  return ctx;
};

export const SpotifyPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { siteContent } = useStudio();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpotifyReady, setIsSpotifyReady] = useState(false);

  const isPlayingRef = useRef(false);
  const userPausedRef = useRef(false);
  const hasAutoStartedRef = useRef(false);
  const pendingPlayRef = useRef(true); // auto-start on landing unless user pauses
  const embedControllerRef = useRef<any>(null);

  const rawSpotifyId = siteContent.spotifyPlaylistId || '2nLiKk1RIeFhbMabi9iQ34';

  const spotifyUri = useMemo(() => {
    const clean = rawSpotifyId.trim();
    if (clean.startsWith('spotify:')) return clean;
    const match = clean.match(/open\.spotify\.com\/(playlist|album|track|artist)\/([a-zA-Z0-9]+)/);
    if (match) return `spotify:${match[1]}:${match[2]}`;
    return `spotify:playlist:${clean}`;
  }, [rawSpotifyId]);

  const spotifyDirectUrl = useMemo(() => {
    const clean = rawSpotifyId.trim();
    if (clean.startsWith('http')) return clean;
    const match = clean.match(/spotify:(playlist|album|track|artist):([a-zA-Z0-9]+)/);
    if (match) return `https://open.spotify.com/${match[1]}/${match[2]}`;
    return `https://open.spotify.com/playlist/${clean}`;
  }, [rawSpotifyId]);

  // Broadcast playback state for giant 33 RPM vinyl & visualizers
  useEffect(() => {
    window.__spotifyIsPlaying = isPlaying;
    window.dispatchEvent(new CustomEvent('171-spotify-state', { detail: { isPlaying } }));
  }, [isPlaying]);

  // Single persistent Spotify IFrame API controller mounted once at root
  useEffect(() => {
    let isMounted = true;

    const initSpotifyController = (IFrameAPI: any) => {
      const container = document.getElementById('spotify-embed-slot-global-root');
      if (!container || !isMounted) return;

      container.replaceChildren();

      try {
        IFrameAPI.createController(
          container,
          { uri: spotifyUri, width: '100%', height: 352 },
          (EmbedController: any) => {
            if (!isMounted) return;
            embedControllerRef.current = EmbedController;
            setIsSpotifyReady(true);

            EmbedController.addListener('playback_update', (e: any) => {
              if (!isMounted) return;
              const isPaused = Boolean(e.data?.isPaused);
              if (!isPaused) {
                isPlayingRef.current = true;
                setIsPlaying(true);
              } else if (userPausedRef.current) {
                isPlayingRef.current = false;
                setIsPlaying(false);
              }
            });

            if (pendingPlayRef.current && !userPausedRef.current) {
              try {
                EmbedController.play();
                isPlayingRef.current = true;
                setIsPlaying(true);
              } catch {
                // Browser may require a user gesture first
              }
              pendingPlayRef.current = false;
            }
          }
        );
      } catch (err) {
        console.warn('Spotify global controller warning:', err);
      }
    };

    if (window.SpotifyIframeApi) {
      initSpotifyController(window.SpotifyIframeApi);
    } else {
      window.__spotifyCallbacks = window.__spotifyCallbacks || [];
      window.__spotifyCallbacks.push((IFrameAPI: any) => {
        if (isMounted) initSpotifyController(IFrameAPI);
      });

      const prevCallback = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = (IFrameAPI: any) => {
        if (prevCallback) {
          try {
            prevCallback(IFrameAPI);
          } catch {
            // ignore
          }
        }
        window.SpotifyIframeApi = IFrameAPI;
        if (isMounted) initSpotifyController(IFrameAPI);
      };

      if (!document.querySelector('script[src*="open.spotify.com/embed/iframe-api"]')) {
        const s = document.createElement('script');
        s.src = 'https://open.spotify.com/embed/iframe-api/v1';
        s.async = true;
        document.body.appendChild(s);
      }
    }

    return () => {
      isMounted = false;
    };
  }, [spotifyUri]);

  // Resume playback on first user gesture if browser blocked pre-gesture autoplay and user didn't pause
  useEffect(() => {
    const handleFirstGesture = () => {
      if (embedControllerRef.current && !isPlayingRef.current && !userPausedRef.current) {
        try {
          embedControllerRef.current.play();
          isPlayingRef.current = true;
          setIsPlaying(true);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const ensurePlaying = useCallback(() => {
    if (userPausedRef.current || hasAutoStartedRef.current) return;
    hasAutoStartedRef.current = true;
    if (embedControllerRef.current) {
      if (!isPlayingRef.current) {
        try {
          embedControllerRef.current.play();
          isPlayingRef.current = true;
          setIsPlaying(true);
        } catch {
          // ignore
        }
      }
    } else {
      pendingPlayRef.current = true;
    }
  }, []);

  const togglePlay = useCallback(() => {
    const nextState = !isPlayingRef.current;
    isPlayingRef.current = nextState;
    userPausedRef.current = !nextState;
    setIsPlaying(nextState);

    if (embedControllerRef.current) {
      try {
        if (nextState) {
          if (typeof embedControllerRef.current.play === 'function') {
            embedControllerRef.current.play();
          } else if (typeof embedControllerRef.current.togglePlay === 'function') {
            embedControllerRef.current.togglePlay();
          }
        } else {
          if (typeof embedControllerRef.current.pause === 'function') {
            embedControllerRef.current.pause();
          } else if (typeof embedControllerRef.current.togglePlay === 'function') {
            embedControllerRef.current.togglePlay();
          }
        }
      } catch (err) {
        console.warn('Spotify play/pause warning:', err);
      }
    } else {
      pendingPlayRef.current = nextState;
    }
  }, []);

  return (
    <SpotifyPlayerContext.Provider
      value={{
        isPlaying,
        isSpotifyReady,
        spotifyDirectUrl,
        togglePlay,
        ensurePlaying,
      }}
    >
      {children}
      {/* Single permanently mounted Spotify IFrame container so navigation NEVER interrupts audio */}
      <div
        className="fixed left-0 top-0 w-0 h-0 overflow-hidden opacity-0 pointer-events-none"
        aria-hidden="true"
      >
        <div id="spotify-embed-slot-global-root" />
      </div>
    </SpotifyPlayerContext.Provider>
  );
};
