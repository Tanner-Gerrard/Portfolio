import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Instagram, Mail, ArrowUpRight } from 'lucide-react';
import { Project, ViewProps } from '../types';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

const getYoutubeId = (url: string) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

let apiLoaded = false;
const loadYoutubeAPI = () => {
  if (apiLoaded) return Promise.resolve();
  return new Promise<void>((resolve) => {
    if (window.YT && window.YT.Player) {
      apiLoaded = true;
      resolve();
      return;
    }
    const existingScript = document.getElementById('youtube-iframe-api');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      if (firstScriptTag && firstScriptTag.parentNode) {
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      } else {
        document.head.appendChild(tag);
      }
    }
    const checkAPI = setInterval(() => {
      if (window.YT && window.YT.Player) {
        clearInterval(checkAPI);
        apiLoaded = true;
        resolve();
      }
    }, 100);
  });
};

const ExpandedVideoPlayer = ({ 
  videoUrl, 
  fallbackImage, 
  title = "Video player",
  aspect = "aspect-[16/9]"
}: { 
  videoUrl: string; 
  fallbackImage?: string; 
  title?: string;
  aspect?: string;
}) => {
  const ytId = getYoutubeId(videoUrl);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const [isPortrait, setIsPortrait] = React.useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 1024 && window.innerHeight > window.innerWidth;
  });

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setIsPortrait(window.innerWidth < 1024 && window.innerHeight > window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  React.useEffect(() => {
    if (!ytId) return;

    let player: any = null;
    let isDestroyed = false;

    loadYoutubeAPI().then(() => {
      if (isDestroyed || !containerRef.current) return;

      const playerDiv = document.createElement('div');
      playerDiv.className = "w-full h-full";
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(playerDiv);

      player = new window.YT.Player(playerDiv, {
        videoId: ytId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : undefined,
          vq: 'hd2160',
        },
        events: {
          onReady: (event: any) => {
            event.target.unMute();
            event.target.setVolume(100);
            try {
              if (typeof event.target.setPlaybackQuality === 'function') {
                event.target.setPlaybackQuality('hd2160');
              }
              if (typeof event.target.setSuggestedQuality === 'function') {
                event.target.setSuggestedQuality('hd2160');
              }
            } catch (e) {}
            event.target.playVideo();

            // Explicitly enforce 4K resolution once playback stream establishes
            setTimeout(() => {
              try {
                if (typeof event.target.setPlaybackQuality === 'function') {
                  event.target.setPlaybackQuality('hd2160');
                }
              } catch (e) {}
            }, 500);
            setTimeout(() => {
              try {
                const available = event.target.getAvailableQualityLevels?.();
                if (available && available.length > 0) {
                  if (available.includes('hd2160')) {
                    event.target.setPlaybackQuality('hd2160');
                  } else if (available.includes('highres')) {
                    event.target.setPlaybackQuality('highres');
                  }
                }
              } catch (e) {}
            }, 1500);
          },
          onPlaybackQualityChange: (event: any) => {
            try {
              const currentQuality = event.data;
              if (currentQuality !== 'hd2160' && currentQuality !== 'highres') {
                const available = event.target.getAvailableQualityLevels?.();
                if (available && available.includes('hd2160')) {
                  event.target.setPlaybackQuality('hd2160');
                }
              }
            } catch (e) {}
          },
          onStateChange: (event: any) => {
            if (event.data === 1 || event.data === 3) { // PLAYING or BUFFERING
              try {
                const available = event.target.getAvailableQualityLevels?.();
                if (available && available.length > 0) {
                  if (available.includes('hd2160')) {
                    event.target.setPlaybackQuality('hd2160');
                  } else if (available.includes('highres')) {
                    event.target.setPlaybackQuality('highres');
                  } else if (available.includes('hd1440')) {
                    event.target.setPlaybackQuality('hd1440');
                  }
                }
              } catch (err) {}
            }
            if (event.data === 0) { // ENDED
              event.target.playVideo();
            }
          },
        },
      });
    });

    return () => {
      isDestroyed = true;
      if (player && typeof player.destroy === 'function') {
        player.destroy();
      }
    };
  }, [ytId]);

  React.useEffect(() => {
    if (ytId) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.play().catch(() => {});
  }, [videoUrl, ytId]);

  if (ytId) {
    const isPortraitForced = aspect.includes('aspect-[3/4]') || aspect.includes('aspect-[4/5]');
    const aspectClass = isPortraitForced 
      ? 'w-[75vw] md:w-[85vw] max-w-[500px] aspect-[3/4]' 
      : 'w-[96vw] md:w-[92vw] lg:w-full max-w-[1280px] aspect-[16/9] max-h-[82vh] md:max-h-[86vh]';

    return (
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`${aspectClass} border-0 shadow-2xl rounded-none overflow-hidden bg-black flex items-center justify-center relative group`}
      >
        {isPortraitForced && (
          <style dangerouslySetInnerHTML={{__html: `
            .youtube-portrait-crop iframe {
              position: absolute !important;
              top: 50% !important;
              left: 50% !important;
              transform: translate(-50%, -50%) !important;
              height: 100% !important;
              width: 237.04% !important;
              max-width: none !important;
            }
          `}} />
        )}
        <div ref={containerRef} className={`absolute inset-0 w-full h-full ${isPortraitForced ? 'youtube-portrait-crop' : ''}`} />
      </div>
    );
  }

  const resolvedSrc = resolveMediaUrl(videoUrl);
  const resolvedPoster = resolveMediaUrl(fallbackImage);

  return (
    <div 
      onClick={(e) => e.stopPropagation()}
      className="relative max-w-full max-h-[78vh] md:max-h-[84vh] lg:max-h-[88vh] flex items-center justify-center overflow-hidden"
    >
      <video
        ref={videoRef}
        src={resolvedSrc}
        poster={resolvedPoster}
        autoPlay
        muted
        playsInline
        controls
        loop
        preload="auto"
        className="max-w-full max-h-[78vh] md:max-h-[84vh] lg:max-h-[88vh] object-contain border-0 shadow-2xl rounded-none"
      >
        <source src={resolvedSrc} type="video/mp4" />
      </video>
    </div>
  );
};

const resolveMediaUrl = (url?: string): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  const cleanUrl = url.startsWith('/') ? url.slice(1) : url;
  const base = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL 
    ? import.meta.env.BASE_URL 
    : './';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}${cleanUrl}`;
};

const ScrollPlayVideo = ({
  src,
  className,
}: {
  src: string;
  className?: string;
}) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('muted', '');

    if (typeof IntersectionObserver === 'undefined') {
      video.play().catch(() => {});
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (video.paused) {
              try {
                video.currentTime = 0;
              } catch {}
              video.play().catch(() => {});
            }
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      loop
      playsInline
      preload="auto"
      className={className}
    />
  );
};

const ProcessVideoPlayer = ({ 
  videoUrl, 
  imageUrl, 
  fallbackYoutubeUrl,
  title, 
  aspectRatio = 'portrait' 
}: { 
  videoUrl: string; 
  imageUrl?: string; 
  fallbackYoutubeUrl?: string;
  title: string;
  aspectRatio?: 'portrait' | 'landscape' | 'auto';
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [loadFailed, setLoadFailed] = React.useState(false);
  
  const directYtId = getYoutubeId(videoUrl);
  const fallbackYtId = fallbackYoutubeUrl ? getYoutubeId(fallbackYoutubeUrl) : null;
  const activeYtId = directYtId || (loadFailed ? fallbackYtId : null);
  
  const isPortrait = aspectRatio === 'portrait';
  const resolvedVideoSrc = resolveMediaUrl(videoUrl);
  const resolvedImageSrc = resolveMediaUrl(imageUrl);

  React.useEffect(() => {
    if (activeYtId) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('muted', '');

    const tryPlay = () => {
      if (!video) return;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          // If browser policy blocked un-interacted autoplay, retry on first touch/click
          const handleInteraction = () => {
            if (video) {
              video.muted = true;
              video.play().catch(() => {
                if (fallbackYtId) setLoadFailed(true);
              });
            }
            window.removeEventListener('touchstart', handleInteraction);
            window.removeEventListener('click', handleInteraction);
            window.removeEventListener('scroll', handleInteraction);
          };
          window.addEventListener('touchstart', handleInteraction, { once: true, passive: true });
          window.addEventListener('click', handleInteraction, { once: true });
          window.addEventListener('scroll', handleInteraction, { once: true, passive: true });
        });
      }
    };

    // IntersectionObserver to start from frame 0 when scrolled into view, pause when offscreen
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && containerRef.current) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (video.paused) {
              try {
                video.currentTime = 0;
              } catch {}
              tryPlay();
            }
          } else if (!video.paused) {
            video.pause();
          }
        });
      }, { threshold: 0.25 });
      observer.observe(containerRef.current);
    } else {
      tryPlay();
    }

    return () => {
      if (observer) observer.disconnect();
      video.pause();
    };
  }, [resolvedVideoSrc, activeYtId, fallbackYtId]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-charcoal select-none">
      {activeYtId ? (
        <div className="absolute inset-0 overflow-hidden bg-charcoal pointer-events-none">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${activeYtId}?autoplay=1&mute=1&loop=1&playlist=${activeYtId}&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&enablejsapi=1`}
            title={title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            className={
              isPortrait
                ? "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-full w-[237.04%] max-w-none select-none pointer-events-none"
                : "absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
            }
            style={{ border: 'none' }}
          />
          <div className="absolute inset-0 bg-transparent z-10" />
        </div>
      ) : (
        <video 
          ref={videoRef}
          src={resolvedVideoSrc} 
          poster={resolvedImageSrc}
          loop 
          muted 
          playsInline
          preload="auto"
          className="w-full h-full object-cover"
          onError={() => {
            if (fallbackYtId) {
              setLoadFailed(true);
            }
          }}
        >
          <source src={resolvedVideoSrc} type="video/mp4" />
        </video>
      )}
    </div>
  );
};

const ExpandedNavButton = ({
  direction,
  onClick,
  showArrows,
}: {
  direction: 'left' | 'right';
  onClick: (e: React.MouseEvent) => void;
  showArrows: boolean;
}) => {
  const Icon = direction === 'left' ? ChevronLeft : ChevronRight;
  return (
    <motion.button
      onClick={onClick}
      animate={{ opacity: showArrows ? 0.5 : 0, pointerEvents: showArrows ? 'auto' : 'none' }}
      whileHover={{ opacity: showArrows ? 1 : 0, scale: showArrows ? 1.05 : 1 }}
      whileTap={{ scale: showArrows ? 0.95 : 1 }}
      transition={{ duration: 0.2 }}
      className={`absolute ${direction === 'left' ? 'left-4 md:left-8' : 'right-4 md:right-8'} top-1/2 -translate-y-1/2 p-3 bg-white/5 border border-white/10 text-white rounded-full focus:outline-none z-50`}
      aria-label={`${direction === 'left' ? 'Previous' : 'Next'} image`}
    >
      <Icon size={24} />
    </motion.button>
  );
};

const renderPackSVG = () => (
  <svg viewBox="0 0 400 300" className="w-full h-auto max-h-[340px] stroke-stone-300 fill-none stroke-[1] select-none">
    {/* Concentric rings to symbolize focus */}
    <circle cx="200" cy="150" r="80" className="stroke-stone-200" strokeDasharray="2 4" />
    
    {/* Technical Pack Drafting */}
    <path d="M140 70 L260 70 L245 250 L155 250 Z" className="stroke-stone-400" />
    {/* Roll top collar details */}
    <ellipse cx="200" cy="70" rx="60" ry="10" className="stroke-stone-300" />
    <path d="M140 70 C 140 85, 260 85, 260 70" className="stroke-stone-300" />
    
    {/* Aluminum Stay */}
    <line x1="200" y1="80" x2="200" y2="240" className="stroke-stone-300" strokeDasharray="4 2" />
    
    {/* Tension Cords */}
    <path d="M140 100 L175 140 L145 180 L180 220 L155 250" className="stroke-stone-200" strokeDasharray="3 3" />
    <path d="M260 100 L225 140 L255 180 L220 220 L245 250" className="stroke-stone-200" strokeDasharray="3 3" />
  </svg>
);

const renderJacketSVG = () => (
  <svg viewBox="0 0 400 300" className="w-full h-auto max-h-[340px] stroke-stone-300 fill-none stroke-[1] select-none">
    <circle cx="200" cy="150" r="80" className="stroke-stone-200" strokeDasharray="2 4" />
    
    {/* Jacket Wireframe */}
    <path d="M175 75 Q200 45 225 75 Q200 85 175 75" className="stroke-stone-300" />
    <path d="M175 75 L165 95 L235 95 L225 75" className="stroke-stone-400" />
    <path d="M235 95 C265 110, 290 145, 305 210 L285 215 C272 165, 252 140, 235 125" className="stroke-stone-400" />
    <path d="M165 95 C135 110, 110 145, 95 210 L115 215 C128 165, 148 140, 165 125" className="stroke-stone-400" />
    <path d="M165 125 L160 240 L200 250 L240 240 L235 125" className="stroke-stone-300" />
    <line x1="200" y1="95" x2="200" y2="250" className="stroke-stone-400" strokeDasharray="3 2" />
  </svg>
);

const renderPantSVG = () => (
  <svg viewBox="0 0 400 300" className="w-full h-auto max-h-[340px] stroke-stone-300 fill-none stroke-[1] select-none">
    <circle cx="200" cy="150" r="80" className="stroke-stone-200" strokeDasharray="2 4" />
    
    {/* Pants silhouette */}
    <path d="M150 65 L250 65" className="stroke-stone-300 stroke-[1.5]" />
    <path d="M150 65 L135 150 L142 265 L182 265 L190 140" className="stroke-stone-400" />
    <path d="M250 65 L265 150 L258 265 L218 265 L210 140" className="stroke-stone-400" />
    <path d="M190 140 Q200 148 210 140" className="stroke-stone-450" />
    <path d="M136 175 H160 M137 182 H155" className="stroke-stone-300" />
    <path d="M264 175 H240 M263 182 H245" className="stroke-stone-300" />
  </svg>
);

const renderGloveSVG = () => (
  <svg viewBox="0 0 540 360" className="w-full h-auto max-h-[345px] stroke-stone-800 fill-none stroke-[1.2] select-none">
    {/* Concentric subtle background tech grid circles to look minimal and technical */}
    <circle cx="270" cy="180" r="105" className="stroke-stone-100" strokeDasharray="3 12" />
    <circle cx="270" cy="180" r="145" className="stroke-stone-100/60" strokeDasharray="1 16" />
    
    {/* Micro scale indicators in corners */}
    <path d="M 40 40 H 55 M 40 40 V 55" className="stroke-stone-200" />
    <path d="M 500 40 H 485 M 500 40 V 55" className="stroke-stone-200" />
    <path d="M 40 320 H 55 M 40 320 V 305" className="stroke-stone-200" />
    <path d="M 500 320 H 485 M 500 320 V 305" className="stroke-stone-200" />

    {/* FINGER LOOPS (From Left to Right: Pinky, Ring, Middle, Index) */}
    {/* Loop 1: Pinky (Leftmost) */}
    <path d="M 194 99 C 181 65, 222 62, 232 95" className="stroke-stone-800" />
    <path d="M 194 99 C 205 82, 225 80, 232 95" className="stroke-stone-500" />
    <path d="M 222 69 C 215 72, 203 86, 201 95" className="stroke-stone-400" />

    {/* Loop 2: Ring */}
    <path d="M 235 88 C 232 46, 280 43, 287 86" className="stroke-stone-800" />
    <path d="M 235 88 C 248 68, 276 66, 287 86" className="stroke-stone-500" />
    <path d="M 273 53 C 265 58, 249 74, 246 86" className="stroke-stone-400" />

    {/* Loop 3: Middle */}
    <path d="M 290 84 C 288 35, 348 32, 355 83" className="stroke-stone-800" />
    <path d="M 290 84 C 308 61, 339 59, 355 83" className="stroke-stone-500" />
    <path d="M 338 42 C 328 48, 307 68, 303 82" className="stroke-stone-400" />

    {/* Loop 4: Index (Rightmost) */}
    <path d="M 358 84 C 356 38, 412 36, 401 100" className="stroke-stone-800" />
    <path d="M 358 84 C 374 62, 396 61, 401 100" className="stroke-stone-500" />
    <path d="M 393 45 C 383 50, 371 74, 369 90" className="stroke-stone-400" />

    {/* MAIN LEATHER WRAP SILHOUETTE */}
    <path 
      d="M 194 99 
         C 188 128, 186 160, 182 178 
         C 152 179, 114 186, 80 202 
         C 50 216, 26 230, 20 248 
         C 17 262, 25 272, 40 270 
         C 64 266, 108 248, 146 226 
         C 172 212, 185 214, 198 218 
         C 238 226, 280 226, 320 216 
         C 346 210, 364 196, 380 180 
         C 396 164, 422 153, 448 141 
         C 462 133, 462 121, 448 115 
         C 428 106, 398 97, 401 100" 
      className="stroke-stone-800 stroke-[1.5]" 
    />

    {/* Double Stitching along Left Wrap Pull Strap */}
    <path 
      d="M 183 186
         C 155 187, 118 194, 85 209 
         C 57 222, 35 235, 29 251
         C 27 257, 31 262, 38 261 
         C 59 257, 102 240, 139 219
         C 165 205, 178 207, 191 211"
      className="stroke-stone-400 stroke-[0.8]" 
      strokeDasharray="2 3" 
    />

    {/* PALM DURABILITY REINFORCEMENT PATCH (Double-Dashed Diagonal Shape) */}
    <path 
      d="M 272 221 L 322 171 C 362 181, 395 201, 410 208" 
      className="stroke-stone-500 stroke-[1]" 
      strokeDasharray="2.5 2.5" 
    />
    <path 
      d="M 270 225 L 322 175 C 362 185, 395 205, 412 212" 
      className="stroke-stone-400 stroke-[0.8]" 
      strokeDasharray="2.5 2.5" 
    />

    {/* VELCRO HOOK STRAP UNDER WRIST (Peaking on Right) */}
    <path 
      d="M 390 202 C 398 222, 408 222, 415 212 L 422 182" 
      className="stroke-stone-700 stroke-[1.2]" 
    />
    <path 
      d="M 394 204 C 400 218, 406 218, 411 211" 
      className="stroke-stone-400 stroke-[0.8]" 
      strokeDasharray="1.5 2" 
    />

    {/* DIAGONAL SEGMENT LINE ON LEFT BODY WRAP */}
    <path d="M 182 178 C 172 195, 155 210, 146 226" className="stroke-stone-300 stroke-[1]" strokeDasharray="3 3" />

    {/* SEWING ACCENTS / TACKS UNDERNEATH FINGER BASES */}
    {/* Pinky Tack */}
    <path d="M 198 108 H 218" className="stroke-stone-400 stroke-[1]" strokeDasharray="2 2" />
    <path d="M 200 112 H 220" className="stroke-stone-400 stroke-[1]" strokeDasharray="2 2" />
    
    {/* Ring Tack */}
    <path d="M 242 96 H 264" className="stroke-stone-400 stroke-[1]" strokeDasharray="2 2" />
    <path d="M 244 100 H 266" className="stroke-stone-400 stroke-[1]" strokeDasharray="2 2" />

    {/* Middle Tack */}
    <path d="M 296 92 H 318" className="stroke-stone-400 stroke-[1]" strokeDasharray="2 2" />
    <path d="M 298 96 H 320" className="stroke-stone-400 stroke-[1]" strokeDasharray="2 2" />
  </svg>
);

const StaticSchematic = ({ projectId, isGlove }: { projectId: string; isGlove?: boolean }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgSrc, setImgSrc] = useState('/images/projects/04-corium-glove/glove-wireframer.svg');

  const renderSVG = () => {
    if (isGlove || projectId === '01') return renderGloveSVG();
    switch (projectId) {
      case '02': return renderPackSVG();
      case '03': return renderJacketSVG();
      case '04': return renderPantSVG();
      default:
        return renderGloveSVG();
    }
  };

  if ((isGlove || projectId === '01') && !imgFailed) {
    return (
      <div className="w-full max-w-full flex items-center justify-center opacity-95 select-none py-4">
        <img 
          src={imgSrc} 
          alt="Glove Wireframe" 
          className="w-full h-auto max-h-[350px] max-w-full object-contain mix-blend-darken"
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgSrc.endsWith('.svg')) {
              setImgSrc('/images/projects/04-corium-glove/glove-wireframer.png');
            } else {
              setImgFailed(true);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-full flex items-center justify-center pointer-events-none opacity-80 select-none py-4">
      {renderSVG()}
    </div>
  );
};

// fallow-ignore-next-line complexity
export const DetailView = ({ view, navTo, isMenuOpen, setIsMenuOpen, activeProject }: ViewProps & { activeProject: Project }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [showArrows, setShowArrows] = useState(true);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const isSwipingRef = React.useRef<boolean>(false);
  const touchStartX = React.useRef<number | null>(null);
  const touchStartY = React.useRef<number | null>(null);

  const isGlove = activeProject.title.toUpperCase().includes('CORIUM');
  const isPack = activeProject.title.toUpperCase().includes('ALPTOUR');

  const getMediaCaption = (index: number) => {
    if (index === 0) {
      return {
        phase: `${activeProject.year} // SYSTEM OVERVIEW`,
        title: activeProject.title,
        description: activeProject.subtitle,
      };
    }
    const currentMedia = zoomableImages[index];
    if (!currentMedia) return null;

    const matchedItem =
      activeProject.process?.find(p => (p.youtubeUrl || p.video || p.image) === currentMedia) ||
      activeProject.motionGallery?.items.find(p => (p.youtubeUrl || p.video || p.image) === currentMedia);
    if (matchedItem) {
      return {
        phase: matchedItem.phase,
        title: matchedItem.title,
        description: matchedItem.description,
      };
    }

    if (activeProject.editorialFeature && activeProject.editorialFeature.image === currentMedia) {
      return {
        phase: activeProject.editorialFeature.eyebrow,
        title: activeProject.editorialFeature.heading,
        description: activeProject.editorialFeature.caption || activeProject.designQuote || '',
      };
    }

    const matchedArchive = activeProject.archiveGallery?.items.find(a => a.image === currentMedia);
    if (matchedArchive) {
      return {
        phase: activeProject.archiveGallery?.eyebrow || 'ARCHIVE',
        title: matchedArchive.title,
        description: matchedArchive.caption,
      };
    }

    const isVideoMedia = !!(getYoutubeId(currentMedia) || /(\.mp4|\.webm|\.mov)/i.test(currentMedia));
    if (isVideoMedia) {
      return {
        phase: `PHASE 05 // PROTO ASSEMBLY`,
        title: isGlove ? `ANATOMICAL GLOVE INTERFACE` : `${activeProject.title.toUpperCase()} WEAR TEST`,
        description: isGlove
          ? `Real-time wear-testing of the active-fit assembly. Demonstrating the snug wrapping technique, perfect anatomical fit, dynamic finger articulation, and absolute tactile sensitivity.`
          : `Real-time field and wear-testing demonstrating garment performance, articulation, and mobility.`,
      };
    }

    if (activeProject.detailImages) {
      const detailIdx = activeProject.detailImages.indexOf(currentMedia);
      if (detailIdx === 0) {
        return {
          phase: `DETAIL // 01`,
          title: `ANATOMICAL REFINEMENT`,
          description: isGlove
            ? `Detailed close-up study of the 0.8mm technical leather wrapping technique, highlighting the monolithic material usage and pure leather texture.`
            : `Macro analysis of secondary interfaces, seam construction integrity, and face fabrics interaction.`,
        };
      }
      if (detailIdx === 1) {
        return {
          phase: `DETAIL // 02`,
          title: `INTERFACE EXECUTION`,
          description: isGlove
            ? `Detailed inspection of the low-profile recessed wrist closure and high-strength UHMWPE stitching paths.`
            : `High-resolution detail of mechanical zippers, closure channels, and functional trim integrations.`,
        };
      }
      if (detailIdx >= 2) {
        return {
          phase: `DETAIL // 0${detailIdx + 1}`,
          title: `MATERIAL & FUNCTIONAL TESTING`,
          description: isGlove
            ? `Anatomical pattern testing and seam stress analysis under active strain.`
            : `Structural analysis of load-bearing zones and composite material behavior.`,
        };
      }
    }

    return null;
  };

  const resetArrowTimer = React.useCallback(() => {
    setShowArrows(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      const isTouch = window.matchMedia('(hover: none)').matches || ('ontouchstart' in window);
      if (isTouch) {
        setShowArrows(false);
      }
    }, 2500);
  }, []);

  React.useEffect(() => {
    if (expandedIndex !== null) {
      resetArrowTimer();
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [expandedIndex, resetArrowTimer]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isSwipingRef.current = false;
    resetArrowTimer();
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    resetArrowTimer();
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = touchStartX.current - e.touches[0].clientX;
    const diffY = touchStartY.current - e.touches[0].clientY;
    if (Math.abs(diffX) > 10 || Math.abs(diffY) > 10) {
      isSwipingRef.current = true;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    resetArrowTimer();
    if (touchStartX.current === null || touchStartY.current === null) return;
    if (e.changedTouches && e.changedTouches.length > 0) {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = touchStartX.current - endX;
      const diffY = touchStartY.current - endY;
      if (Math.abs(diffX) > Math.abs(diffY)) {
        if (Math.abs(diffX) > 40) {
          isSwipingRef.current = true;
          if (diffX > 0) {
            setExpandedIndex((prev) => {
              if (prev === null) return null;
              return (prev + 1) % zoomableImages.length;
            });
          } else {
            setExpandedIndex((prev) => {
              if (prev === null) return null;
              return (prev - 1 + zoomableImages.length) % zoomableImages.length;
            });
          }
        }
      }
    }
    setTimeout(() => {
      isSwipingRef.current = false;
    }, 100);
    touchStartX.current = null;
    touchStartY.current = null;
  };

  // Lightbox expanded view media list
  const galleryVideo = activeProject.youtubeUrl || activeProject.process?.find(p => p.youtubeUrl)?.youtubeUrl || activeProject.video || activeProject.process?.find(p => p.video)?.video;
  const zoomableImages: string[] = [];
  if (activeProject.image) {
    zoomableImages.push(activeProject.image);
  }
  if (activeProject.detailImages && activeProject.detailImages.length > 0) {
    activeProject.detailImages.forEach((img) => {
      if (img && !zoomableImages.includes(img)) {
        zoomableImages.push(img);
      }
    });
  }
  if (galleryVideo && !zoomableImages.includes(galleryVideo)) {
    zoomableImages.push(galleryVideo);
  }
  if (activeProject.editorialFeature?.image && !zoomableImages.includes(activeProject.editorialFeature.image)) {
    zoomableImages.push(activeProject.editorialFeature.image);
  }
  if (activeProject.process) {
    activeProject.process.forEach(item => {
      const media = item.youtubeUrl || item.video || item.image;
      if (media && !zoomableImages.includes(media)) {
        zoomableImages.push(media);
      }
    });
  }
  if (activeProject.motionGallery) {
    activeProject.motionGallery.items.forEach(item => {
      const media = item.youtubeUrl || item.video || item.image;
      if (media && !zoomableImages.includes(media)) {
        zoomableImages.push(media);
      }
    });
  }
  if (activeProject.archiveGallery) {
    activeProject.archiveGallery.items.forEach(item => {
      if (item.image && !zoomableImages.includes(item.image)) {
        zoomableImages.push(item.image);
      }
    });
  }

  const getFallbackImage = () => {
    if (expandedIndex === null) return '';
    const currentMedia = zoomableImages[expandedIndex];
    if (!currentMedia) return activeProject.image || '';
    if (isGlove && (getYoutubeId(currentMedia) || /(\.mp4|\.webm|\.mov)/i.test(currentMedia))) {
      return activeProject.detailImages?.[2] || '/images/projects/04-corium-glove/detail-1.avif';
    }
    const matchedItem =
      activeProject.process?.find(p => (p.youtubeUrl || p.video || p.image) === currentMedia) ||
      activeProject.motionGallery?.items.find(p => (p.youtubeUrl || p.video || p.image) === currentMedia);
    if (matchedItem?.image) {
      return matchedItem.image;
    }
    return activeProject.image || currentMedia || '';
  };
  const fallbackImageForExpandedView = getFallbackImage();

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setExpandedIndex((prev) => {
          if (prev === null) return null;
          return (prev - 1 + zoomableImages.length) % zoomableImages.length;
        });
      } else if (e.key === 'ArrowRight') {
        setExpandedIndex((prev) => {
          if (prev === null) return null;
          return (prev + 1) % zoomableImages.length;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomableImages.length]);

  React.useEffect(() => {
    if (expandedIndex === null) {
      setPulseTrigger(0);
    } else if (prevIndex !== null) {
      const isWrapForward = prevIndex === zoomableImages.length - 1 && expandedIndex === 0;
      const isWrapBackward = prevIndex === 0 && expandedIndex === zoomableImages.length - 1;
      if (isWrapForward || isWrapBackward) {
        setPulseTrigger(p => p + 1);
      }
    }
    setPrevIndex(expandedIndex);
  }, [expandedIndex, zoomableImages.length]);

  const expandedImage = expandedIndex !== null ? zoomableImages[expandedIndex] : null;

  return (
    <div className="min-h-screen bg-surface font-sans selection:bg-dynasty/20">
    <Header view={view} navTo={navTo} isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} className="bg-surface/80 backdrop-blur-md" />

    <main className="max-w-[1600px] mx-auto pt-6 pb-32">
      <section className="px-8 md:px-10 lg:px-12">
        <div className="lg:hidden mb-8 pb-6 border-b border-outline">
          <p className="text-technical-label text-dynasty mb-2">selected works // 2026</p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
            {activeProject.title}
          </h1>
          <p className="text-sm md:text-base text-gray-500 uppercase tracking-wide leading-relaxed mt-2">
            {activeProject.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-stretch">
          <div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <div 
                className={`${
                  isGlove ? 'aspect-[3/4]' : 'aspect-[4/5]'
                } bg-surface-dim/30 overflow-hidden cursor-zoom-in group relative w-full`}
                onClick={() => setExpandedIndex(0)}
              >
                <img 
                  src={activeProject.image} 
                  alt={`${activeProject.title} — ${activeProject.subtitle} by Tanner Gerrard`} 
                  className={`w-full h-full ${isGlove ? 'object-contain' : 'object-cover'} opacity-100 transition-all duration-700 group-hover:scale-105`} 
                  style={activeProject.objectPosition ? { objectPosition: activeProject.objectPosition } : undefined}
                  loading="eager"
                  fetchPriority="high"
                />
              </div>
            </motion.div>
          </div>

          <div className="flex flex-col h-full justify-between">
            <div className="flex flex-col">
              <div className="hidden lg:block pb-6 border-b border-outline">
                <p className="text-technical-label text-dynasty mb-2">selected works // 2026</p>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
                  {activeProject.title}
                </h1>
                <p className="text-sm md:text-base text-gray-500 uppercase tracking-wide leading-relaxed mt-2">
                  {activeProject.subtitle}
                </p>
              </div>

              <div className="py-5 border-b border-outline grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6">
                <div>
                  <p className="text-technical-label text-gray-400 mb-1">Material</p>
                  <p className="text-data-mono text-charcoal">{activeProject.specs.material}</p>
                </div>
                <div>
                  <p className="text-technical-label text-gray-400 mb-1">Weight</p>
                  <p className="text-data-mono text-charcoal">{activeProject.specs.weight}</p>
                </div>
                {activeProject.specs.volume ? (
                  <div>
                    <p className="text-technical-label text-gray-400 mb-1">Volume</p>
                    <p className="text-data-mono text-charcoal">{activeProject.specs.volume}</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-technical-label text-gray-400 mb-1">Output</p>
                    <p className="text-data-mono text-charcoal">{activeProject.specs.movement}</p>
                  </div>
                )}
              </div>

              <div className="py-6 border-b border-outline">
                <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                  {activeProject.technicalOverview || (isPack 
                    ? 'The Alptour is a modular alpine system designed for approach-to-summit efficiency. Constructed from Ultra 200X, it balances extreme abrasion resistance with a weight-to-volume ratio optimized for sustained vertical movement.'
                    : `Engineered for high-output movement in variable alpine conditions.`)}
                </p>
              </div>

              <div className="py-6 border-b border-outline">
                <h3 className="text-xs font-semibold tracking-wider uppercase text-charcoal mb-4">Key Features</h3>
                <ul className="space-y-3.5">
                  {((activeProject.keyFeatures || (isPack ? [
                    "Dual ice-tool attachments with pick-protection",
                    "A-frame and diagonal ski carry compatibility",
                    "Removable HDPE framesheet with AL stay",
                    "Ultra 200X high-tenacity composite construction",
                    "Roll-top closure for +/- 10L volume flexibility"
                  ] : [
                    "Anatomical shaping for fit and comfort",
                    "Articulated elbows for unrestricted mobility",
                    "Gusseted underarms for lift-off protection",
                    "Adjustable StormHood™ with laminated brim",
                    "Hem drawcord seals out drafts"
                  ]))).map((feature, i) => (
                    <li key={i} className="flex gap-3 items-start text-sm text-gray-600">
                      <span className="w-1.5 h-1.5 bg-dynasty mt-1.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {isGlove && (
              <div className="pt-6 pb-0 lg:mt-auto">
                <h3 className="text-xs font-semibold tracking-wider uppercase text-dynasty mb-3">
                  Direct Orders
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                  Small-batch pairs built by hand. Direct orders and field tester inquiries are handled directly via Instagram DM or email.
                </p>
                <div className="flex flex-wrap items-center gap-6">
                  <a 
                    href="https://www.instagram.com/nihilalpine/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider normal-case text-charcoal hover:text-dynasty transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5 animate-none" />
                    <span>@nihilalpine</span>
                  </a>
                  <a 
                    href="mailto:tannerbgerrard@gmail.com?subject=Corium%20Glove%20Order" 
                    className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-charcoal hover:text-dynasty transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>tannerbgerrard@gmail.com</span>
                  </a>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>

      {isGlove && (
        <section className="mt-16 px-8 md:px-10 lg:px-12 border-t border-outline/40 pt-12">
          <div className="grid grid-cols-1 lg:landscape:grid-cols-3 gap-12 lg:gap-16 items-start">
            
            {/* Left 1/3: Header */}
            <div className="col-span-1">
              <h3 className="text-technical-label text-dynasty mb-4 tracking-[0.3em]">System Anatomy</h3>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
                Corium Schematic.
              </h2>
            </div>

            {/* Right 2/3: PNG Image */}
            <div className="relative w-full flex justify-center items-center select-none col-span-1 lg:landscape:col-span-2">
              <picture className="w-full flex justify-center items-center">
                <source 
                  srcSet="/images/projects/04-corium-glove/mobile-callout.png" 
                  media="(max-width: 768px)" 
                />
                <source 
                  srcSet="/images/projects/04-corium-glove/callout-portrait.png" 
                  media="(max-width: 1024px), (orientation: portrait)" 
                />
                <img 
                  src="/images/projects/04-corium-glove/callout-outline.png" 
                  alt="Corium Glove Wireframe Callout Schematic" 
                  className="w-full h-auto max-h-[85vh] object-contain rounded-md" 
                  referrerPolicy="no-referrer"
                />
              </picture>
            </div>

          </div>
        </section>
      )}

      {activeProject.editorialFeature && (
        <section className="mt-16 pt-12 px-8 md:px-10 lg:px-12 border-t border-outline">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-1 space-y-5">
              <div>
                <h3 className="text-technical-label text-dynasty mb-3 tracking-[0.25em]">
                  {activeProject.editorialFeature.eyebrow}
                </h3>
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
                  {activeProject.editorialFeature.heading}
                </h2>
              </div>
              {activeProject.designQuote && (
                <p className="text-sm md:text-base font-medium text-charcoal leading-relaxed border-l-2 border-dynasty pl-4">
                  {activeProject.designQuote}
                </p>
              )}
              {activeProject.editorialFeature.caption && (
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed font-light">
                  {activeProject.editorialFeature.caption}
                </p>
              )}
            </div>

            <div className="lg:col-span-2">
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  const idx = zoomableImages.indexOf(activeProject.editorialFeature!.image);
                  setExpandedIndex(idx >= 0 ? idx : 0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const idx = zoomableImages.indexOf(activeProject.editorialFeature!.image);
                    setExpandedIndex(idx >= 0 ? idx : 0);
                  }
                }}
                className={
                  activeProject.editorialFeature.aspect === 'natural'
                    ? 'inline-block max-w-full overflow-hidden group cursor-zoom-in relative shadow-sm'
                    : `${activeProject.editorialFeature.aspect || 'aspect-[16/10]'} bg-charcoal/10 overflow-hidden group cursor-zoom-in relative shadow-sm w-full`
                }
              >
                <img
                  src={activeProject.editorialFeature.image}
                  alt={activeProject.editorialFeature.heading}
                  className={
                    activeProject.editorialFeature.aspect === 'natural'
                      ? 'block w-auto max-w-full max-h-[82vh] h-auto transition-transform duration-700 group-hover:scale-[1.02]'
                      : 'w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]'
                  }
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {activeProject.process && (
        <section className="mt-20 pt-14 px-8 md:px-10 lg:px-12 border-t border-outline">
          <div className="mb-14">
            <h3 className="text-technical-label text-dynasty mb-3 tracking-[0.25em]">Process Archive</h3>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
              From Sketch <br/>to System.
            </h2>
          </div>

          {/* Reverted Layout: Three-wide for images, and full-width for video elements */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 md:gap-x-12 gap-y-16 items-start">
            {activeProject.process.map((item, idx) => {
              const videoSrc = item.video || item.youtubeUrl;
              if (videoSrc) {
                const isDirectMp4 = !item.youtubeUrl && !!item.video;
                return (
                  <motion.div 
                    key={item.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.05 }}
                    className="col-span-1 md:col-span-2 lg:col-span-3 border-t border-outline pt-10 mt-4 first:border-0 first:pt-0 first:mt-0"
                  >
                    {isDirectMp4 ? (
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16 items-start">
                        <div className="lg:col-span-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-dynasty/60 font-bold">{(idx + 1).toString().padStart(2, '0')}</span>
                            <p className="text-[10px] font-mono text-dynasty tracking-widest uppercase">{item.phase}</p>
                          </div>
                          <h4 className="text-xl font-bold uppercase tracking-tight text-charcoal">{item.title}</h4>
                          <p className="text-gray-600 text-xs sm:text-sm leading-relaxed font-light">
                            {item.description}
                          </p>
                        </div>
                        <div className="lg:col-span-2 flex justify-start">
                          <div
                            className="inline-block overflow-hidden group cursor-zoom-in relative shadow-sm"
                            onClick={() => {
                              const media = item.video || item.image;
                              const mediaIdx = zoomableImages.indexOf(media);
                              setExpandedIndex(mediaIdx >= 0 ? mediaIdx : 0);
                            }}
                          >
                            <ScrollPlayVideo
                              src={item.video!}
                              className="block w-auto max-w-full max-h-[78vh] h-auto"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div 
                        className="bg-charcoal overflow-hidden group cursor-zoom-in relative aspect-video portrait:aspect-[3/4] lg:aspect-video w-full rounded-none border-0 shadow-lg"
                        onClick={() => {
                          const media = item.youtubeUrl || item.video || item.image;
                          const mediaIdx = zoomableImages.indexOf(media);
                          setExpandedIndex(mediaIdx >= 0 ? mediaIdx : 0);
                        }}
                      >
                        <ProcessVideoPlayer 
                          videoUrl={videoSrc} 
                          imageUrl={item.image} 
                          fallbackYoutubeUrl={item.youtubeUrl || activeProject.youtubeUrl}
                          title={item.title} 
                          aspectRatio="landscape"
                        />
                      </div>
                    )}
                  </motion.div>
                );
              }

              return (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="col-span-1 space-y-5"
                >
                  <div 
                    className={`${item.aspect || activeProject.processGridAspect || 'aspect-[4/3]'} ${
                      item.bgClass ? item.bgClass : item.fit === 'contain' ? 'bg-white border border-outline/80' : 'bg-charcoal/10'
                    } overflow-hidden group cursor-zoom-in relative rounded-none shadow-sm`}
                    onClick={() => {
                      const media = item.youtubeUrl || item.video || item.image;
                      const mediaIdx = zoomableImages.indexOf(media);
                      setExpandedIndex(mediaIdx >= 0 ? mediaIdx : 0);
                    }}
                  >
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className={`w-full h-full ${item.fit === 'contain' ? (item.bgClass ? 'object-contain' : 'object-contain p-2') : 'object-cover'} transition-transform duration-700 hover:scale-105`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-dynasty/60 font-bold">{(idx + 1).toString().padStart(2, '0')}</span>
                      <p className="text-[10px] font-mono text-dynasty tracking-widest uppercase">{item.phase}</p>
                    </div>
                    <h4 className="text-lg font-bold uppercase tracking-tight text-charcoal">{item.title}</h4>
                    <p className="text-gray-600 text-xs sm:text-sm leading-relaxed font-light">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {activeProject.motionGallery && (
        <section className="mt-20 pt-14 px-8 md:px-10 lg:px-12 border-t border-outline">
          <div className="mb-10 max-w-2xl">
            <h3 className="text-technical-label text-dynasty mb-3 tracking-[0.25em]">
              {activeProject.motionGallery.eyebrow}
            </h3>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
              {activeProject.motionGallery.heading}
            </h2>
            {activeProject.motionGallery.description && (
              <p className="text-gray-600 text-sm md:text-base leading-relaxed mt-3">
                {activeProject.motionGallery.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 items-start">
            {activeProject.motionGallery.items.map((item, idx) => (
              <div key={item.id} className="space-y-3">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    const media = item.video || item.image;
                    const mediaIdx = zoomableImages.indexOf(media);
                    setExpandedIndex(mediaIdx >= 0 ? mediaIdx : 0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const media = item.video || item.image;
                      const mediaIdx = zoomableImages.indexOf(media);
                      setExpandedIndex(mediaIdx >= 0 ? mediaIdx : 0);
                    }
                  }}
                  className="inline-block w-full overflow-hidden group cursor-zoom-in relative shadow-sm"
                >
                  <ScrollPlayVideo
                    src={item.video!}
                    className="block w-full h-auto"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-dynasty/60 font-bold">
                      {(idx + 1).toString().padStart(2, '0')}
                    </span>
                    <p className="text-[10px] font-mono text-dynasty tracking-widest uppercase">
                      {item.phase}
                    </p>
                  </div>
                  <h4 className="text-sm font-bold uppercase tracking-tight text-charcoal">
                    {item.title}
                  </h4>
                  <p className="text-gray-600 text-xs leading-relaxed font-light">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeProject.archiveGallery && (
        <section className="mt-24 pt-16 px-8 md:px-10 lg:px-12 border-t border-outline">
          <div className="mb-12 max-w-2xl">
            <h3 className="text-technical-label text-dynasty mb-3 tracking-[0.25em]">
              {activeProject.archiveGallery.eyebrow}
            </h3>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
              {activeProject.archiveGallery.heading}
            </h2>
            {activeProject.archiveGallery.description && (
              <p className="text-gray-600 text-sm md:text-base leading-relaxed mt-3">
                {activeProject.archiveGallery.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 items-start">
            {activeProject.archiveGallery.items.map((item) => (
              <div key={item.id} className="space-y-4">
                <div
                  className={`${item.aspect || 'aspect-[3/4]'} ${
                    item.fit === 'contain' ? 'bg-white border border-outline/80' : 'bg-charcoal/10'
                  } overflow-hidden group cursor-zoom-in relative shadow-sm`}
                  onClick={() => {
                    const mediaIdx = zoomableImages.indexOf(item.image);
                    setExpandedIndex(mediaIdx >= 0 ? mediaIdx : 0);
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className={`w-full h-full ${
                      item.fit === 'contain' ? 'object-contain p-2' : 'object-cover'
                    } transition-transform duration-700 group-hover:scale-105`}
                    loading="lazy"
                  />
                </div>
                <div className="space-y-1.5">
                  {item.year && (
                    <p className="text-[10px] font-mono text-dynasty tracking-widest uppercase">
                      {item.year}
                    </p>
                  )}
                  <h4 className="text-sm font-bold uppercase tracking-tight text-charcoal">
                    {item.title}
                  </h4>
                  <p className="text-gray-600 text-xs leading-relaxed font-light">
                    {item.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>

    <Footer navTo={navTo} showBackToIndex={true} className="border-t border-outline" />

    <AnimatePresence>
      {expandedIndex !== null && expandedImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => {
            if (isSwipingRef.current) return;
            setExpandedIndex(null);
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[500] bg-black/95 backdrop-blur-md overflow-hidden cursor-zoom-out select-none flex flex-col items-center justify-center"
        >
          {/* Top navigation status bar */}
          <div className="fixed top-6 left-6 right-6 flex justify-between items-center z-50 pointer-events-none">
            <motion.span 
              key={pulseTrigger}
              animate={pulseTrigger > 0 ? {
                color: ["rgba(255, 255, 255, 0.4)", "#ce2c21", "#ce2c21", "rgba(255, 255, 255, 0.4)"]
              } : {}}
              transition={{ duration: 0.8, times: [0, 0.25, 0.7, 1], ease: "easeInOut" }}
              className="text-xs font-mono tracking-widest text-white/40 uppercase inline-block pointer-events-auto"
            >
              INDEX // [ {(expandedIndex + 1).toString().padStart(2, '0')} / {zoomableImages.length.toString().padStart(2, '0')} ]
            </motion.span>
            <button 
              onClick={() => setExpandedIndex(null)}
              className="text-white/60 hover:text-white transition-colors duration-200 focus:outline-none p-2 pointer-events-auto"
            >
              <span className="text-xs font-mono tracking-widest uppercase">Close // Esc</span>
            </button>
          </div>
          
          <div className="h-full w-full flex items-center justify-center p-4">
            <div className="relative max-w-none w-[95vw] h-[90vh] flex items-center justify-center limit-click">
              <motion.div
                key={expandedIndex}
                initial={{ opacity: 0.5, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 lg:gap-10 p-4 w-full h-full"
              >
                <div className="relative flex-grow min-w-0 flex items-center justify-center w-full max-h-[78vh] md:max-h-[84vh] lg:max-h-[88vh]">
                  {/* Left Navigation Arrow */}
                  <ExpandedNavButton
                    direction="left"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedIndex((prev) => {
                        if (prev === null) return null;
                        return (prev - 1 + zoomableImages.length) % zoomableImages.length;
                      });
                    }}
                    showArrows={showArrows}
                  />

                  {/* Right Navigation Arrow */}
                  <ExpandedNavButton
                    direction="right"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedIndex((prev) => {
                        if (prev === null) return null;
                        return (prev + 1) % zoomableImages.length;
                      });
                    }}
                    showArrows={showArrows}
                  />
                  {(() => {
                    if (!expandedImage) return null;
                    const ytId = getYoutubeId(expandedImage);
                    const isDirectVideo = /(\.mp4|\.webm|\.mov)/i.test(expandedImage);
                    if (ytId || isDirectVideo) {
                      const matchedProcess = activeProject.process?.find(p => (p.youtubeUrl || p.video || p.image) === expandedImage);
                      const computedAspect = matchedProcess?.aspect || (isDirectVideo && expandedIndex === 3 ? 'aspect-[3/4]' : 'aspect-[16/9]');

                      return (
                        <ExpandedVideoPlayer 
                          videoUrl={expandedImage}
                          fallbackImage={fallbackImageForExpandedView}
                          title="Video playback"
                          aspect={computedAspect}
                        />
                      );
                    }
                    return (
                      <img 
                        src={expandedImage || fallbackImageForExpandedView || ''} 
                        alt={`Expanded view ${expandedIndex + 1}`} 
                        className="max-w-full max-h-[78vh] md:max-h-[84vh] lg:max-h-[88vh] object-contain select-none border-0 shadow-2xl rounded-none cursor-zoom-out animate-none bg-charcoal/20"
                        onClick={() => setExpandedIndex(null)}
                        referrerPolicy="no-referrer"
                      />
                    );
                  })()}
                </div>

                {/* Minimalist technical details and descriptions beneath or alongside expanded media */}
                {(() => {
                  const caption = getMediaCaption(expandedIndex);
                  if (!caption) return null;
                  return (
                    <motion.div 
                      onClick={(e) => e.stopPropagation()}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1, duration: 0.3 }}
                      className="w-full md:w-[280px] lg:w-[320px] shrink-0 text-center md:text-left px-4 md:px-0 md:pl-8 lg:pl-10 select-text pointer-events-auto flex flex-col justify-center border-t border-white/10 md:border-t-0 md:border-l md:border-white/10 pt-6 md:pt-0 max-w-md md:max-w-none mx-auto md:mx-0"
                    >
                      <p className="text-[10px] sm:text-xs font-mono text-dynasty tracking-widest uppercase mb-2">
                        {caption.phase}
                      </p>
                      <h4 className="text-white text-base sm:text-lg lg:text-xl font-bold uppercase tracking-tight mb-2 lg:mb-4">
                        {caption.title}
                      </h4>
                      <p className="text-white/60 text-xs sm:text-sm leading-relaxed font-light">
                        {caption.description}
                      </p>
                      {expandedImage && getYoutubeId(expandedImage) && (
                        <a 
                          href={`https://www.youtube.com/watch?v=${getYoutubeId(expandedImage)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 mt-4 text-[11px] font-mono tracking-wider text-dynasty hover:text-white transition-colors duration-200 uppercase"
                        >
                          <span>Open on YouTube (4K)</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </motion.div>
                  );
                })()}
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);
};
