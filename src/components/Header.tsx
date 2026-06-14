import React, { useRef, useEffect } from "react";
import { Search, Tv, Calendar, Heart, ShieldAlert } from "lucide-react";

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  selectedYear: number | null;
  setSelectedYear: (year: number | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  tvModeActive: boolean;
  setTvModeActive: (active: boolean) => void;
  favoriteCount: number;
  selectedBrand: "Todos" | "RAW" | "SmackDown";
  setSelectedBrand: (brand: "Todos" | "RAW" | "SmackDown") => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  selectedYear,
  setSelectedYear,
  searchQuery,
  setSearchQuery,
  tvModeActive,
  setTvModeActive,
  favoriteCount,
  selectedBrand,
  setSelectedBrand
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const years = [2001, 2002, 2003, 2004, 2005, 2006];

  // Shortcut key 'S' or '/' to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "f" && e.ctrlKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/10 px-4 py-4 md:px-8 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        
        {/* Left Section: Logo & Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-start gap-4 lg:gap-8">
          
          {/* Logo with Red block and Black Italic tracking-tighter */}
          <div className="flex items-center gap-2.5 group cursor-pointer select-none" onClick={() => { setSelectedYear(null); setCurrentTab("inicio"); }}>
            <div className="w-8 h-8 bg-red-600 flex items-center justify-center font-black italic rounded text-white shadow-[0_0_8px_#ef4444] text-lg">
              W
            </div>
            <span className="text-lg font-black tracking-tighter italic uppercase text-white group-hover:text-red-500 transition-colors">
              WRESTLE VAULT
            </span>
          </div>

          {/* Navigation links matching active bar styling */}
          <nav className="flex items-center gap-2 text-sm font-medium">
            <button
              id="btn-nav-inicio"
              onClick={() => setCurrentTab("inicio")}
              className={`transition-all duration-200 cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${
                currentTab === "inicio"
                  ? "bg-white/10 text-white border-l-2 border-red-600"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              Inicio
            </button>

            <button
              id="btn-nav-shows"
              onClick={() => setCurrentTab("shows")}
              className={`transition-all duration-200 cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${
                currentTab === "shows"
                  ? "bg-white/10 text-white border-l-2 border-red-600"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              Shows
            </button>

            <button
              id="btn-nav-favorites"
              onClick={() => setCurrentTab("favoritos")}
              className={`transition-all duration-200 cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                currentTab === "favoritos"
                  ? "bg-white/10 text-white border-l-2 border-red-600"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span>Mi Lista</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none ${
                favoriteCount > 0 ? "bg-red-600 text-white shadow-[0_0_8px_#ef4444]" : "bg-white/10 text-white/50"
              }`}>
                {favoriteCount}
              </span>
            </button>
          </nav>
        </div>

        {/* Center / Right controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 lg:gap-4 justify-end">
          
          {/* Integrated Rounded Search Input */}
          <div className="relative flex-1 sm:max-w-xs">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-white/40">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="search-episodes"
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar Raw, SmackDown, época..."
              className="w-full text-xs font-sans pl-10 pr-8 py-2 bg-white/5 border border-white/10 hover:border-white/20 focus:outline-none focus:border-red-600 tracking-wide text-white placeholder-white/30 rounded-full outline-none transition-colors"
            />
            {searchQuery && (
              <button
                id="btn-clear-search"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-white/40 hover:text-white font-sans text-xs cursor-pointer"
              >
                ✖
              </button>
            )}
          </div>

          {/* Brand Switcher (RAW / SmackDown brand selector) */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg border border-white/10 select-none shrink-0">
            <button
              id="btn-brand-all"
              onClick={() => setSelectedBrand("Todos")}
              className={`px-3 py-1 text-[11px] rounded transition-all duration-200 whitespace-nowrap font-bold uppercase tracking-wider cursor-pointer ${
                selectedBrand === "Todos"
                  ? "bg-white/15 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              Todos
            </button>
            <button
              id="btn-brand-raw"
              onClick={() => setSelectedBrand("RAW")}
              className={`px-2.5 py-1 text-[11px] rounded transition-all duration-200 font-bold uppercase tracking-wider cursor-pointer ${
                selectedBrand === "RAW"
                  ? "bg-red-600 text-white shadow-[0_0_8px_#ef4444]"
                  : "text-white/60 hover:text-red-500 hover:bg-white/5"
              }`}
            >
              RAW
            </button>
            <button
              id="btn-brand-smackdown"
              onClick={() => setSelectedBrand("SmackDown")}
              className={`px-2.5 py-1 text-[11px] rounded transition-all duration-200 font-bold uppercase tracking-wider cursor-pointer ${
                selectedBrand === "SmackDown"
                  ? "bg-blue-600 text-white shadow-[0_0_8px_#2563eb]"
                  : "text-white/60 hover:text-blue-500 hover:bg-white/5"
              }`}
            >
              SD
            </button>
          </div>

          {/* Year Switcher (Classic round bar from screenshot styled with theme) */}
          <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-lg border border-white/10 overflow-x-auto scrollbar-none select-none">
            <button
              id="btn-year-all"
              onClick={() => setSelectedYear(null)}
              className={`px-3 py-1 text-[11px] rounded transition-all duration-200 whitespace-nowrap font-bold uppercase tracking-wider cursor-pointer ${
                selectedYear === null
                  ? "bg-red-600 text-white shadow-[0_0_8px_#ef4444]"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              Todos
            </button>
            
            {years.map((y) => (
              <button
                id={`btn-year-${y}`}
                key={y}
                onClick={() => setSelectedYear(y)}
                className={`px-3 py-1 text-[11px] rounded transition-all duration-200 font-bold cursor-pointer ${
                  selectedYear === y
                    ? "bg-red-600 text-white shadow-[0_0_8px_#ef4444]"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                {y}
              </button>
            ))}
          </div>

          {/* Smart TV Remote Mode Toggle */}
          <button
            id="btn-toggle-tv-mode"
            onClick={() => setTvModeActive(!tvModeActive)}
            title="Activar control por teclado (Mando de TV)"
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg border transition-all duration-350 cursor-pointer ${
              tvModeActive
                ? "bg-red-600/20 border-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]"
                : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Tv className={`w-3.5 h-3.5 ${tvModeActive ? "animate-pulse" : ""}`} />
            <span>TV</span>
          </button>
          
          {/* User badge like the polished mockups */}
          <div className="hidden xl:flex items-center gap-2.5 pl-2 border-l border-white/10">
            <div className="flex flex-col items-end leading-none">
              <span className="text-[9px] text-white/40 uppercase tracking-wider font-mono">USUARIO</span>
              <span className="text-xs font-bold text-red-500 italic block mt-0.5">ADMIN</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 to-blue-600 border border-white/20 shadow-[0_0_8px_rgba(239,68,68,0.2)]"></div>
          </div>

        </div>

      </div>
    </header>
  );
};
