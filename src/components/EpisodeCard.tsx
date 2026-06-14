import React, { memo } from "react";
import { Play, Heart, CheckCircle } from "lucide-react";
import { Episode } from "../data/episodes";

interface EpisodeCardProps {
  episode: Episode;
  isFocused: boolean;
  isFavorite: boolean;
  isSeen: boolean;
  watchedProgress?: {
    currentTime: number;
    duration: number;
    percentage: number;
  };
  onPlay: (episode: Episode) => void;
  onToggleFavorite: (episode: Episode, e: React.MouseEvent) => void;
  onToggleSeen: (episode: Episode, e: React.MouseEvent) => void;
  tvMode: boolean;
}

export const EpisodeCard: React.FC<EpisodeCardProps> = memo(({
  episode,
  isFocused,
  isFavorite,
  isSeen,
  watchedProgress,
  onPlay,
  onToggleFavorite,
  onToggleSeen,
  tvMode
}) => {
  // Translate month names slightly more cleanly
  const formatSpanishDate = (date: Date) => {
    const day = date.getDate();
    const months = [
      "Ene", "Feb", "Mar", "Abr", "May", "Jun",
      "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
    ];
    return `${day} ${months[date.getMonth()]}`;
  };

  const isRaw = episode.brand === "RAW";

  const getBrandTagClass = () => {
    if (isRaw) {
      return "bg-[#b91c1c]/15 text-red-500 border-red-650/40 shadow-[0_0_8px_rgba(239,68,68,0.15)]";
    }
    return "bg-[#1d4ed8]/15 text-blue-500 border-blue-650/40 shadow-[0_0_8px_rgba(59,130,246,0.15)]";
  };

  return (
    <div
      id={`episode-card-${episode.id}`}
      onClick={() => onPlay(episode)}
      className={`relative flex-none w-[175px] sm:w-[210px] h-[270px] sm:h-[315px] rounded-xl overflow-hidden bg-[#121212] border-2 transition-all duration-300 cursor-pointer select-none tv-active-card group group/card ${
        isFocused
          ? isRaw
            ? "border-red-650 shadow-[0_0_16px_rgba(239,68,68,0.7)] scale-[1.04] z-10"
            : "border-blue-650 shadow-[0_0_16px_rgba(59,130,246,0.7)] scale-[1.04] z-10"
          : isRaw
            ? "border-white/10 hover:border-red-600 hover:scale-105 hover:shadow-[0_8px_20px_rgba(239,68,68,0.3)]"
            : "border-white/10 hover:border-blue-600 hover:scale-105 hover:shadow-[0_8px_20px_rgba(59,130,246,0.3)]"
      }`}
    >
      {/* Background Image / Poster */}
      <div className="absolute inset-0 shine-overlay">
        <img
          src={episode.image}
          alt={episode.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500 ease-out"
        />
        {/* Cinematic gradient backdrop overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90 group-hover/card:opacity-95 transition-opacity duration-300" />
      </div>

      {/* Brand Watermark for that Wrestle Vault visual touch */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden select-none opacity-10">
        <span className={`text-[6xl] sm:text-7xl font-black italic tracking-tighter uppercase leading-none select-none ${
          isRaw ? "text-red-600" : "text-blue-600"
        }`}>
          {isRaw ? "RAW" : "S.D."}
        </span>
      </div>

      {/* Brand Corner Badge */}
      <div className="absolute top-3 left-3 z-10">
        <span className={`text-[9px] font-sans font-black uppercase py-0.5 px-2 rounded border tracking-widest select-none ${getBrandTagClass()}`}>
          {episode.brand}
        </span>
      </div>

      {/* Interactive Quick action overlays */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 opacity-0 group-hover/card:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
        <button
          id={`btn-fav-${episode.id}`}
          onClick={(e) => onToggleFavorite(episode, e)}
          title={isFavorite ? "Eliminar de favoritos" : "Guardar en favoritos"}
          className={`p-1.5 rounded-lg border transition-all duration-200 backdrop-blur-md cursor-pointer ${
            isFavorite
              ? "bg-red-600/30 border-red-500 text-red-400 font-bold"
              : "bg-black/80 border-white/10 text-white/60 hover:text-white hover:bg-black"
          }`}
        >
          <Heart className="w-3.5 h-3.5 fill-current" />
        </button>

        <button
          id={`btn-seen-${episode.id}`}
          onClick={(e) => onToggleSeen(episode, e)}
          title={isSeen ? "Marcar como no visto" : "Marcar como visto"}
          className={`p-1.5 rounded-lg border transition-all duration-200 backdrop-blur-md cursor-pointer ${
            isSeen
              ? "bg-green-600/30 border-green-500 text-green-400 font-bold"
              : "bg-black/80 border-white/10 text-white/60 hover:text-white hover:bg-black"
          }`}
        >
          <CheckCircle className="w-3.5 h-3.5 fill-current" />
        </button>
      </div>

      {/* Front-facing indicators for seen/favorites if not actively hovered */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 duration-200 group-hover/card:opacity-0">
        {isFavorite && (
          <div className="bg-red-600 p-1.5 rounded shadow-[0_0_8px_rgba(239,68,68,0.5)]">
            <Heart className="w-2.5 h-2.5 fill-white text-white" />
          </div>
        )}
        {isSeen && (
          <div className="bg-green-600 p-1.5 rounded shadow-[0_0_8px_rgba(34,197,94,0.5)]">
            <CheckCircle className="w-2.5 h-2.5 fill-white text-white" />
          </div>
        )}
      </div>

      {/* Play Hover Overlay Banner in the center */}
      <div className="absolute inset-y-0 inset-x-0 flex items-center justify-center pointer-events-none group-hover/card:scale-110 duration-300">
        <div className="bg-red-600 text-white rounded-full p-4 shadow-xl opacity-0 scale-75 group-hover/card:opacity-100 group-hover/card:scale-100 transition-all duration-300 ease-out">
          <Play className="w-5 h-5 fill-white translate-x-0.5" />
        </div>
      </div>

      {/* Bottom Content Metadata Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 flex flex-col justify-end text-left z-10 pointer-events-none">
        
        {/* Title */}
        <h4 className="font-sans font-black text-sm text-white leading-tight tracking-wide group-hover/card:text-red-500 transition-colors duration-200 select-none uppercase italic">
          {episode.title}
        </h4>
        
        {/* Date and Year Metadata */}
        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-white/50 font-bold uppercase select-none font-mono">
          <span className="truncate">
            {formatSpanishDate(episode.date)}
          </span>
          <span className="text-white/20">•</span>
          <span className={`${isRaw ? "text-red-500" : "text-blue-500"}`}>
            {episode.year}
          </span>
        </div>

        {/* Dynamic Continue Watching Progress Bar */}
        {watchedProgress && (
          <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-red-600"
              style={{ width: `${watchedProgress.percentage}%` }}
            />
          </div>
        )}
      </div>

      {/* Micro indicator if this is focused via TV keyboard mode */}
      {isFocused && (
        <div className="absolute inset-x-0 bottom-0 h-[4px] bg-red-600 animate-pulse z-30" />
      )}
    </div>
  );
});

EpisodeCard.displayName = "EpisodeCard";
