import React, { useRef, useState, useEffect } from "react";
import {
  Play, Pause, Volume2, VolumeX, Maximize, RotateCcw,
  SkipForward, ChevronRight, X, AlertCircle, HelpCircle, Monitor, Sparkles, CheckCircle
} from "lucide-react";
import { Episode } from "../data/episodes";

interface VideoPlayerProps {
  episode: Episode;
  onClose: () => void;
  onPlayNext?: (current: Episode) => void;
  playlist: Episode[];
  isSeen: boolean;
  onToggleSeen: (episode: Episode) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  episode,
  onClose,
  onPlayNext,
  playlist,
  isSeen,
  onToggleSeen
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [retroAspect, setRetroAspect] = useState(true); // 4:3 box ratios for classic wrestling!
  const [crtFilter, setCrtFilter] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorCount, setErrorCount] = useState(0);
  const [hasError, setHasError] = useState(false);

  // Resume state
  const [resumeTime, setResumeTime] = useState<number | null>(null);
  const [showResumeToast, setShowResumeToast] = useState(false);

  // Auto-play countdown at the end
  const [nextCountdown, setNextCountdown] = useState<number | null>(null);

  // Sync state & local storage
  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    setErrorCount(0);
    setNextCountdown(null);

    // Check progress
    const progressKey = `wwf_progress_${episode.id}`;
    const saved = localStorage.getItem(progressKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.currentTime > 5 && parsed.currentTime < parsed.duration - 15) {
        setResumeTime(parsed.currentTime);
        setShowResumeToast(true);
        // Timeout to hide toast
        setTimeout(() => setShowResumeToast(false), 6000);
      } else {
        setResumeTime(null);
        setShowResumeToast(false);
      }
    } else {
      setResumeTime(null);
      setShowResumeToast(false);
    }
  }, [episode]);

  // Handle keybindings for physical remote / keyboard on TV
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser scrolling for action keys when player is open
      const activeElement = document.activeElement;
      if (activeElement && activeElement.tagName === "INPUT") return;

      switch (e.key) {
        case " ": // Space
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowLeft": // Rewind 10s
          e.preventDefault();
          skipTime(-10);
          showIndicator("rewind");
          break;
        case "ArrowRight": // Fast Forward 10s
          e.preventDefault();
          skipTime(10);
          showIndicator("forward");
          break;
        case "ArrowUp": // Vol up
          e.preventDefault();
          adjustVolume(0.05);
          break;
        case "ArrowDown": // Vol down
          e.preventDefault();
          adjustVolume(-0.05);
          break;
        case "m":
        case "M": // Mute
          e.preventDefault();
          toggleMute();
          break;
        case "f":
        case "F": // Fullscreen
          e.preventDefault();
          toggleFullscreen();
          break;
        case "a":
        case "A": // Retro aspect toggle
          e.preventDefault();
          setRetroAspect(prev => !prev);
          break;
        case "c":
        case "C": // CRT filter toggle
          e.preventDefault();
          setCrtFilter(prev => !prev);
          break;
        case "Escape": // Close
          e.preventDefault();
          onClose();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, volume, isMuted, crtFilter, retroAspect, episode]);

  // Handle dynamic volume update on element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Dynamic visual indicators
  const [visualIndicator, setVisualIndicator] = useState<string | null>(null);
  const showIndicator = (type: string) => {
    setVisualIndicator(type);
    setTimeout(() => setVisualIndicator(null), 850);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
        showIndicator("pause");
      } else {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
          showIndicator("play");
        }).catch((err) => {
          console.error("Autoplay failed:", err);
          // Retry
          videoRef.current?.play();
          setIsPlaying(true);
        });
      }
    }
  };

  const skipTime = (amount: number) => {
    if (videoRef.current) {
      let newTime = videoRef.current.currentTime + amount;
      if (newTime < 0) newTime = 0;
      if (newTime > duration) newTime = duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const adjustVolume = (amount: number) => {
    setVolume(prev => {
      let next = prev + amount;
      if (next < 0) next = 0;
      if (next > 1) next = 1;
      setIsMuted(next === 0);
      return next;
    });
    showIndicator("volume");
  };

  const toggleMute = () => {
    setIsMuted(prev => !prev);
    showIndicator("volume");
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(err => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  // Sync fullscreen state in case they exit via Esc key
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Time update progress callback
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const cur = videoRef.current.currentTime;
      setCurrentTime(cur);

      // Periodically save progress to local storage
      if (Math.floor(cur) % 3 === 0) {
        const progressKey = `wwf_progress_${episode.id}`;
        localStorage.setItem(progressKey, JSON.stringify({
          currentTime: cur,
          duration,
          percentage: (cur / duration) * 100,
          updatedAt: Date.now()
        }));

        // Trigger custom storage event to refresh background cards
        window.dispatchEvent(new Event("storage"));
      }
    }
  };

  // Meta loaded to fetch duration
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setIsLoading(false);

      // Prompt to resume if applicable
      if (resumeTime) {
        // Just trigger play if we can or wait for they click
      }
    }
  };

  const executeResume = () => {
    if (videoRef.current && resumeTime) {
      videoRef.current.currentTime = resumeTime;
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      });
      setShowResumeToast(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  // Video error handling for archive.org CORS/network stability
  const handleVideoError = (e: any) => {
    console.error("Video element loading error:", e);
    setIsLoading(false);
    setErrorCount(prev => {
      const next = prev + 1;
      if (next >= 2) {
        setHasError(true);
      }
      return next;
    });
  };

  // Skip video helper if file fails or they want to jump ahead
  const handleVideoEnded = () => {
    setIsPlaying(false);
    // Mark as seen automatically when they reach the end!
    if (!isSeen) {
      onToggleSeen(episode);
    }

    if (onPlayNext) {
      setNextCountdown(6);
    }
  };

  // Next countdown tick-tock
  useEffect(() => {
    if (nextCountdown !== null) {
      if (nextCountdown > 0) {
        const timer = setTimeout(() => setNextCountdown(nextCountdown - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        setNextCountdown(null);
        if (onPlayNext) {
          onPlayNext(episode);
        }
      }
    }
  }, [nextCountdown, onPlayNext, episode]);

  // Helper format time
  const formatTimeStr = (secs: number) => {
    if (isNaN(secs)) return "00:00";
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);

    const mStr = String(m).padStart(2, "0");
    const sStr = String(s).padStart(2, "0");

    if (h > 0) {
      return `${h}:${mStr}:${sStr}`;
    }
    return `${mStr}:${sStr}`;
  };

  // Recommended list (excluding current episode, sorting by next episodes)
  const upNextList = playlist
    .filter(ep => ep.id !== episode.id)
    .slice(0, 4);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center font-sans">
      
      {/* Dynamic interactive CRT screen bezel overlay if in Retro aspect */}
      <div
        ref={containerRef}
        className={`relative w-full h-full flex flex-col justify-between overflow-hidden bg-zinc-950 transition-all duration-300 ${
          crtFilter ? "crt" : ""
        }`}
      >
        
        {/* TOP STATUS OVERLAY CHROME */}
        <div className="absolute top-0 inset-x-0 bg-gradient-to-b from-black/80 via-black/40 to-transparent p-4 md:p-6 flex items-center justify-between z-30 pointer-events-auto">
          {/* Back Action */}
          <button
            id="player-back-btn"
            onClick={onClose}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4 text-red-500" />
            <span className="text-xs font-bold uppercase tracking-wider">Cerrar señal</span>
          </button>

          {/* Episode Info display */}
          <div className="text-center">
            <span className="font-display font-extrabold text-sm md:text-lg text-white block select-none tracking-wide uppercase text-glow-red">
              {episode.title}
            </span>
            <span className="text-[10px] md:text-xs text-zinc-400 font-medium font-mono">
              Fecha: {episode.dateStr} • {episode.brand} Clásico
            </span>
          </div>

          {/* Active styling switches for TV customization */}
          <div className="flex items-center gap-2">
            <button
              id="player-aspect-toggle"
              onClick={() => setRetroAspect(prev => !prev)}
              className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                retroAspect
                  ? "bg-red-600/20 border-red-500 text-red-400"
                  : "bg-zinc-900/90 border-zinc-800 text-zinc-400 hover:text-white"
              }`}
              title="Alternar Aspecto Retro de TV (4:3)"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{retroAspect ? "Aspecto: 4:3 Box" : "Aspecto: Estirado"}</span>
            </button>

            <button
              id="player-crt-toggle"
              onClick={() => setCrtFilter(prev => !prev)}
              className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                crtFilter
                  ? "bg-red-600/20 border-red-500 text-red-400"
                  : "bg-zinc-900/90 border-zinc-800 text-zinc-400 hover:text-white"
              }`}
              title="Filtro Retro CRT Scanlines"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{crtFilter ? "Filtro CRT: On" : "CRT: Off"}</span>
            </button>
          </div>
        </div>

        {/* RECENT PLAYBACK ACTION NOTIFICATORS */}
        {visualIndicator && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="bg-black/80 px-6 py-4 rounded-2xl border border-zinc-800 text-zinc-100 flex flex-col items-center gap-2 animate-ping duration-300">
              {visualIndicator === "play" && <Play className="w-8 h-8 text-green-500" />}
              {visualIndicator === "pause" && <Pause className="w-8 h-8 text-yellow-500" />}
              {visualIndicator === "rewind" && <RotateCcw className="w-8 h-8 text-zinc-300" />}
              {visualIndicator === "forward" && <SkipForward className="w-8 h-8 text-zinc-300" />}
              {visualIndicator === "volume" && (
                <div className="flex flex-col items-center">
                  <Volume2 className="w-8 h-8 text-red-500" />
                  <span className="text-xs font-mono font-bold mt-1">{Math.round(volume * 100)}%</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CORE VIDEO SCREEN ELEMENT */}
        <div className="flex-1 w-full flex items-center justify-center bg-black relative">
          
          {/* LOADING VINTAGE CRT PLACEHOLDER */}
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 z-20 select-none">
              <div className="relative flex flex-col items-center">
                
                {/* Vintage metallic loading circle spinner */}
                <div className="w-16 h-16 border-4 border-red-600/30 border-t-red-600 rounded-full animate-spin"></div>
                
                <span className="font-display text-base font-extrabold uppercase text-white tracking-[0.15em] mt-6 animate-pulse text-glow-red">
                  Sintonizando Señal WWF...
                </span>
                <span className="text-xs text-zinc-500 mt-2 font-mono">
                  Soportando archivo.org • {episode.brand} #{episode.episodeNumber}
                </span>

                <div className="mt-8 bg-zinc-900 border border-zinc-800 p-4 rounded-xl max-w-sm text-center">
                  <p className="text-[11px] text-zinc-400 leading-normal">
                    Los servidores externos de Internet Archive pueden tardar de 3 a 8 segundos en resolver la transmisión de vídeo. Por favor, aguarda un instante de nostalgia.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* FATAL ERROR WORKAROUND SCREEN */}
          {hasError && (
            <div className="absolute inset-0 bg-zinc-950 z-20 flex flex-col items-center justify-center p-8 select-none border border-red-500/20 text-center">
              <div className="max-w-md bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-2xl flex flex-col items-center">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                
                <h3 className="font-display font-black text-white text-lg uppercase tracking-wide">
                  Señal Bloqueada por el Servidor
                </h3>
                
                <p className="text-zinc-400 text-xs mt-3 leading-relaxed">
                  El servidor de Internet Archive ha devuelto un error de conexión para esta URL pública. Para tu seguridad y comodidad, hemos habilitado un enlace de derivación directo para que lo juegues de inmediato o lo abras en un reproductor nativo.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-3 mt-6 w-full">
                  <a
                    href={episode.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wide shadow-md text-center transition-colors"
                  >
                    Abrir en Nueva Pestaña 🌐
                  </a>
                  <button
                    onClick={() => {
                      setHasError(false);
                      setIsLoading(true);
                      videoRef.current?.load();
                    }}
                    className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs uppercase tracking-wide border border-zinc-700 transition-colors"
                  >
                    Reintentar Conexión
                  </button>
                </div>

                <span className="text-[10px] text-zinc-600 font-mono mt-4 block">
                  Link: {episode.url.substring(0, 50)}...
                </span>
              </div>
            </div>
          )}

          {/* HTML5 Video Box with adjustable aspect configs */}
          <video
            ref={videoRef}
            src={episode.url}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onError={handleVideoError}
            onEnded={handleVideoEnded}
            onWaiting={() => setIsLoading(true)}
            onPlaying={() => setIsLoading(false)}
            onClick={togglePlay}
            autoPlay
            playsInline
            controls={false}
            className={`transition-all duration-500 ${
              retroAspect 
                ? "aspect-[4/3] h-full object-contain bg-zinc-900/50 shadow-[0_0_80px_rgba(239,68,68,0.06)]" 
                : "w-full h-full object-contain"
            }`}
          />

          {/* CENTER PLAY/PAUSE BIG TV BUTTON OVERLAY */}
          {!isLoading && !hasError && nextCountdown === null && (
            <button
              id="player-center-play-overlay"
              onClick={togglePlay}
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center rounded-full transition-all duration-300 pointer-events-auto ${
                !isPlaying
                  ? "w-20 h-20 md:w-28 md:h-28 bg-red-600 hover:bg-red-500 text-white border-4 border-white/20 shadow-[0_0_25px_rgba(239,68,68,0.85)] scale-110 opacity-100"
                  : "w-16 h-16 md:w-20 md:h-20 bg-black/45 hover:bg-red-600/90 text-white border-2 border-white/10 opacity-0 hover:opacity-100 scale-95 hover:scale-105"
              }`}
              title={isPlaying ? "Pausar" : "Reproducir"}
            >
              {isPlaying ? (
                <Pause className="w-8 h-8 md:w-10 md:h-10 fill-white text-white" />
              ) : (
                <Play className="w-10 h-10 md:w-14 md:h-14 fill-white text-white translate-x-1" />
              )}
            </button>
          )}

          {/* 4:3 BOX RETRO TV FRAME ACCENT Gimmick */}
          {retroAspect && !isFullscreen && (
            <>
              {/* Left frame shadow pill */}
              <div className="absolute left-0 inset-y-0 w-[8%] md:w-[12%] bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-transparent pointer-events-none border-r border-zinc-900/30" />
              {/* Right frame shadow pill */}
              <div className="absolute right-0 inset-y-0 w-[8%] md:w-[12%] bg-gradient-to-l from-zinc-950 via-zinc-950/90 to-transparent pointer-events-none border-l border-zinc-900/30" />
            </>
          )}
        </div>

        {/* BOTTOM VIDEO CHROME FOOTER CONTROLS */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4 md:p-6 flex flex-col gap-4 z-30 pointer-events-auto">
          
          {/* SCRUB / PROGRESS BAR */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-zinc-400 select-none">
              {formatTimeStr(currentTime)}
            </span>
            
            <input
              id="player-time-slider"
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-red-600 outline-none hover:h-2 transition-all"
            />
            
            <span className="text-[11px] font-mono text-zinc-400 select-none">
              {formatTimeStr(duration)}
            </span>
          </div>

          {/* CORE ACTION BUTTONS BAR */}
          <div className="flex items-center justify-between">
            {/* Left elements: playback actions */}
            <div className="flex items-center gap-4">
              <button
                id="player-play-toggle"
                onClick={togglePlay}
                className="p-3 bg-red-600 hover:bg-red-500 text-white rounded-full transition-transform hover:scale-105 cursor-pointer shadow-lg"
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white translate-x-0.5" />}
              </button>

              <button
                id="player-rewind-10"
                onClick={() => skipTime(-10)}
                className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Retroceder 10s (Flecha Izquierda)"
              >
                <RotateCcw className="w-4.5 h-4.5" />
              </button>

              <button
                id="player-forward-10"
                onClick={() => skipTime(10)}
                className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Adelantar 10s (Flecha Derecha)"
              >
                <SkipForward className="w-4.5 h-4.5" />
              </button>

              {/* Volume sliders */}
              <div className="flex items-center gap-2 group/volume ml-2">
                <button
                  id="player-mute-toggle"
                  onClick={toggleMute}
                  className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-4.5 h-4.5 text-zinc-500" /> : <Volume2 className="w-4.5 h-4.5 text-red-500" />}
                </button>
                <input
                  id="player-volume-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const nextVol = parseFloat(e.target.value);
                    setVolume(nextVol);
                    setIsMuted(nextVol === 0);
                  }}
                  className="w-16 sm:w-20 h-1 bg-zinc-800 rounded-full accent-red-600 cursor-pointer outline-none group-hover/volume:w-24 transition-all"
                />
              </div>
            </div>

            {/* Right actions: stats indicators */}
            <div className="flex items-center gap-4">
              {/* Marker seen/unseen directly inside */}
              <button
                id="player-toggle-seen-indicator"
                onClick={() => onToggleSeen(episode)}
                className={`text-[10px] uppercase font-bold tracking-wider border rounded-lg px-2.5 py-1 transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSeen
                    ? "bg-green-600/10 border-green-500 text-green-400"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800"
                }`}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{isSeen ? "Visto" : "Marcar como Visto"}</span>
              </button>

              {/* Binge skip button */}
              {onPlayNext && (
                <button
                  id="player-play-next-btn"
                  onClick={() => onPlayNext(episode)}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-xs font-bold font-sans uppercase tracking-widest bg-zinc-900/60 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 px-3 py-1.5 rounded-lg cursor-pointer transition-all"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}

              {/* Fullscreen request */}
              <button
                id="player-fullscreen-toggle"
                onClick={toggleFullscreen}
                className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Pantalla Completa"
              >
                <Maximize className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* SAVE PROGRESS RESUME PROMPT MODAL */}
        {showResumeToast && resumeTime && (
          <div className="absolute bottom-[95px] left-4 md:left-8 z-40 bg-zinc-900/95 backdrop-blur border border-zinc-800 rounded-2xl p-4 max-w-sm flex items-center gap-3 shadow-2xl animate-bounce">
            <div className="bg-red-600/10 border border-red-500/20 p-2.5 rounded-xl text-red-500">
              <RotateCcw className="w-5 h-5 animate-spin duration-3000" />
            </div>
            
            <div className="flex-1 text-left">
              <span className="text-xs font-bold text-white block">
                ¿Seguir viendo donde lo dejaste?
              </span>
              <span className="text-[10px] text-zinc-400 block mt-0.5">
                Guardado en el minuto {formatTimeStr(resumeTime)}
              </span>
              
              <div className="flex items-center gap-2 mt-3.5">
                <button
                  id="btn-resume-accept"
                  onClick={executeResume}
                  className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Sí, reanudar
                </button>
                <button
                  id="btn-resume-discard"
                  onClick={() => {
                    setShowResumeToast(false);
                    setResumeTime(null);
                  }}
                  className="px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-750 text-zinc-400 hover:text-white font-semibold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Ver de cero
                </button>
              </div>
            </div>

            <button
              id="btn-resume-toast-close"
              onClick={() => setShowResumeToast(false)}
              className="text-zinc-500 hover:text-zinc-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* AUTO-PLAY NEXT EPISODE COUNTDOWN OVERLAY */}
        {nextCountdown !== null && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-zinc-950/95 animate-fade-in select-none p-6">
            <div className="max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-3xl text-center flex flex-col items-center">
              <span className="bg-green-600/15 border border-green-500/30 text-green-400 font-mono text-xs font-bold tracking-widest uppercase rounded-full px-3 py-1 mb-4">
                ¡Episodio Terminado!
              </span>

              <h2 className="font-display font-black text-2xl text-white uppercase tracking-wide">
                Siguiente Episodio En Camino
              </h2>

              <p className="text-zinc-400 text-xs mt-2 font-mono">
                Cargando en: <span className="text-red-500 font-extrabold font-display text-lg">{nextCountdown}s</span>
              </p>

              {/* Next episode tiny card visualization logic */}
              <div className="mt-8 flex items-center justify-center gap-4 border border-zinc-800/80 bg-zinc-950 p-4 rounded-xl max-w-sm">
                <img
                  src={playlist[0]?.image}
                  alt="Up Next"
                  className="w-12 h-16 rounded object-cover"
                />
                <div className="text-left flex-1 min-w-0">
                  <span className="text-[10px] text-zinc-500 font-mono block">UP NEXT / RECOMENDADO</span>
                  <span className="text-xs font-bold text-white truncate block mt-0.5">{playlist[0]?.title}</span>
                  <span className="text-[10px] text-zinc-400 block mt-1">{playlist[0]?.dateStr}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-8 w-full">
                <button
                  id="btn-autoplay-skip"
                  onClick={() => {
                    setNextCountdown(null);
                    if (onPlayNext) onPlayNext(episode);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wide shadow-md transition-colors cursor-pointer"
                >
                  Ver Ahora
                </button>
                <button
                  id="btn-autoplay-cancel"
                  onClick={() => setNextCountdown(null)}
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs uppercase tracking-wide border border-zinc-700 transition-colors cursor-pointer"
                >
                  Volver al Menú
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
