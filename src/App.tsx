import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Header } from "./components/Header";
import { EpisodeCard } from "./components/EpisodeCard";
import { VideoPlayer } from "./components/VideoPlayer";
import { episodesData, Episode } from "./data/episodes";
import { Play, Flame, Heart, Sparkles, CheckCircle, HelpCircle, Gamepad2, Info, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";

export default function App() {
  // Navigation states
  const [currentTab, setCurrentTab] = useState<string>("inicio");

  const [selectedYear, setSelectedYear] = useState<number | null>(() => {
    try {
      const lastId = localStorage.getItem("wrestle_last_played_id");
      if (lastId) {
        const idNum = parseInt(lastId, 10);
        const ep = episodesData.find((e) => e.id === idNum);
        if (ep) return ep.year;
      }
    } catch {}
    return null;
  });

  const [selectedMonth, setSelectedMonth] = useState<number | null>(() => {
    try {
      const lastId = localStorage.getItem("wrestle_last_played_id");
      if (lastId) {
        const idNum = parseInt(lastId, 10);
        const ep = episodesData.find((e) => e.id === idNum);
        if (ep) return ep.month;
      }
    } catch {}
    return null;
  });

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [tvModeActive, setTvModeActive] = useState<boolean>(false);

  // Reset selectedMonth when selectedYear changes, bypassing first mount
  const isFirstMount = useRef(true);
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    setSelectedMonth(null);
  }, [selectedYear]);

  // Brand sub-filter (Todos, RAW, SmackDown)
  const [selectedBrand, setSelectedBrand] = useState<"Todos" | "RAW" | "SmackDown">("Todos");

  // Interaction collections in localStorage
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("wwf_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [seen, setSeen] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("wwf_seen");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Keep track of resume progress lists
  const [watchHistory, setWatchHistory] = useState<Record<number, any>>({});

  // Active playing modal
  const [activeVideo, setActiveVideo] = useState<Episode | null>(null);

  // TV D-Pad Matrix states
  const [activeRow, setActiveRow] = useState<number>(0);
  const [activeCol, setActiveCol] = useState<number>(0);

  // Track last played/focused episode to preserve scroll positions
  const [lastPlayedId, setLastPlayedId] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem("wrestle_last_played_id");
      return saved ? parseInt(saved, 10) : null;
    } catch {
      return null;
    }
  });

  // Load history on mount and keep sync
  const reloadHistoryState = useCallback(() => {
    const historyMap: Record<number, any> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("wwf_progress_")) {
          const episodeId = parseInt(key.replace("wwf_progress_", ""), 10);
          const value = localStorage.getItem(key);
          if (value) {
            historyMap[episodeId] = JSON.parse(value);
          }
        }
      }
    } catch (e) {
      console.error("Failed to parse history progress:", e);
    }
    setWatchHistory(historyMap);
  }, []);

  useEffect(() => {
    reloadHistoryState();
    // React to changes in other components
    const handleStorageChange = () => reloadHistoryState();
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [reloadHistoryState]);

  // Save collections with callbacks
  useEffect(() => {
    localStorage.setItem("wwf_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("wwf_seen", JSON.stringify(seen));
  }, [seen]);

  // Core filter logic matching inputs
  const filteredEpisodes = useMemo(() => {
    return episodesData.filter((ep) => {
      // 1. Year filter
      if (selectedYear !== null && ep.year !== selectedYear) {
        return false;
      }
      // 2. Month filter
      if (selectedMonth !== null && ep.month !== selectedMonth) {
        return false;
      }
      // 3. Brand selector
      if (selectedBrand !== "Todos" && ep.brand !== selectedBrand) {
        return false;
      }
      // 4. Search query
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesDate = ep.dateStr.toLowerCase().includes(query);
        const matchesMonthName = ep.monthName.toLowerCase().includes(query);
        const matchesTitle = ep.title.toLowerCase().includes(query);
        const matchesBrand = ep.brand.toLowerCase().includes(query);
        const matchesYear = ep.year.toString().includes(query);
        return matchesDate || matchesMonthName || matchesTitle || matchesBrand || matchesYear;
      }
      return true;
    });
  }, [selectedYear, selectedMonth, selectedBrand, searchQuery]);

  // Calculate "Seguir Viendo" (Continue watching) list dynamically
  const continueWatchingList = useMemo(() => {
    return episodesData
      .filter((ep) => {
        const progress = watchHistory[ep.id];
        // Must have progress points between 4s and near-end
        return (
          progress &&
          progress.currentTime > 5 &&
          progress.currentTime < progress.duration - 15
        );
      })
      .sort((a, b) => {
        const pA = watchHistory[a.id]?.updatedAt || 0;
        const pB = watchHistory[b.id]?.updatedAt || 0;
        return pB - pA; // most recent first
      });
  }, [watchHistory]);

  // Organize content into categorized rows
  const sectionRows = useMemo(() => {
    // If in favorites tab, we just render Favorites!
    if (currentTab === "favoritos") {
      const favList = filteredEpisodes.filter((ep) => favorites.includes(ep.id));
      return [
        {
          id: "row-favorites",
          title: "Mi Lista • Favoritos Guardados",
          episodes: favList,
          description: "Episodios seleccionados por ti para volver a verlos cuando quieras."
        }
      ];
    }

    // If in Shows tab, we group specifically by Brand!
    if (currentTab === "shows") {
      const rawEps = filteredEpisodes.filter((ep) => ep.brand === "RAW");
      const sdEps = filteredEpisodes.filter((ep) => ep.brand === "SmackDown");
      
      const rowsToShow = [];
      if (rawEps.length > 0) {
        rowsToShow.push({
          id: "row-brand-raw",
          title: "WWE RAW",
          episodes: rawEps,
          description: "La histórica marca roja de los lunes por la noche. Hogar de combates legendarios y rivalidades ardientes de la era dorada."
        });
      }
      if (sdEps.length > 0) {
        rowsToShow.push({
          id: "row-brand-smackdown",
          title: "WWE Friday Night SmackDown",
          episodes: sdEps,
          description: "La marca azul de los viernes por la noche. Presentando el mejor entretenimiento deportivo, vuelos espectaculares y choques titánicos."
        });
      }
      return rowsToShow;
    }

    const rows: Array<{ id: string; title: string; episodes: Episode[]; description?: string }> = [];

    // Row 1: Seguir viendo (only if not empty and in home tab)
    if (currentTab === "inicio" && continueWatchingList.length > 0) {
      rows.push({
        id: "row-continue-watching",
        title: "Seguir viendo",
        episodes: continueWatchingList,
        description: "Continúa viendo tus shows justos desde donde te quedaste."
      });
    }

    // Now organize filtered list by months and/or years
    if (selectedYear !== null) {
      // Group by months of select year
      const monthsPresent = Array.from(new Set(filteredEpisodes.map((ep) => ep.month))).sort((a: number, b: number) => a - b);
      monthsPresent.forEach((m) => {
        const mEpisodes = filteredEpisodes.filter((ep) => ep.month === m);
        const mName = mEpisodes[0]?.monthName || "Mes";
        rows.push({
          id: `row-month-${selectedYear}-${m}`,
          title: `${mName} del ${selectedYear}`,
          episodes: mEpisodes
        });
      });
    } else {
      // Group by years, then show top recent months
      const yearsPresent = [2001, 2002, 2003, 2004, 2005, 2006];
      yearsPresent.forEach((y) => {
        const yEpisodes = filteredEpisodes.filter((ep) => ep.year === y);
        if (yEpisodes.length > 0) {
          rows.push({
            id: `row-year-${y}`,
            title: `Temporada ${y}`,
            episodes: yEpisodes.slice(0, 16), // top 16 to keep grid readable, click year to see all
            description: `Principales enfrentamientos y semanales de la era dorada del año ${y}. Pulsa en el año arriba para ver todos los meses.`
          });
        }
      });
    }

    return rows.filter((row) => row.episodes.length > 0);
  }, [currentTab, filteredEpisodes, favorites, continueWatchingList, selectedYear]);

  // Handle D-Pad TV Matrix keys
  useEffect(() => {
    if (!tvModeActive || sectionRows.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Block defaults so TV D-PAD behaves safely
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"].includes(e.key)) {
        if (activeVideo) return; // Ignore on active player
        e.preventDefault();
      }

      switch (e.key) {
        case "ArrowUp":
          setActiveRow((prev) => {
            const next = Math.max(prev - 1, 0);
            // reset col index if next row has fewer items
            const nextRowLength = sectionRows[next]?.episodes.length || 1;
            setActiveCol((col) => Math.min(col, nextRowLength - 1));
            return next;
          });
          break;
        case "ArrowDown":
          setActiveRow((prev) => {
            const next = Math.min(prev + 1, sectionRows.length - 1);
            const nextRowLength = sectionRows[next]?.episodes.length || 1;
            setActiveCol((col) => Math.min(col, nextRowLength - 1));
            return next;
          });
          break;
        case "ArrowRight":
          setActiveCol((prev) => {
            const rowLength = sectionRows[activeRow]?.episodes.length || 1;
            return Math.min(prev + 1, rowLength - 1);
          });
          break;
        case "ArrowLeft":
          setActiveCol((prev) => Math.max(prev - 1, 0));
          break;
        case "Enter":
          const focusedEpisode = sectionRows[activeRow]?.episodes[activeCol];
          if (focusedEpisode) {
            handlePlayEpisode(focusedEpisode);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tvModeActive, sectionRows, activeRow, activeCol, activeVideo]);

  // Auto-scroll inside horizontal rails on Arrow focus
  useEffect(() => {
    if (!tvModeActive || sectionRows.length === 0) return;
    const focusedEp = sectionRows[activeRow]?.episodes[activeCol];
    if (focusedEp) {
      const cardElem = document.getElementById(`episode-card-${focusedEp.id}`);
      if (cardElem) {
        cardElem.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    }
  }, [activeRow, activeCol, tvModeActive, sectionRows]);

  // Custom play interactions
  const handlePlayEpisode = (episode: Episode) => {
    setActiveVideo(episode);
    setLastPlayedId(episode.id);
    try {
      localStorage.setItem("wrestle_last_played_id", episode.id.toString());
    } catch (e) {
      console.error("Failed to save last played episode ID:", e);
    }

    // Sync TV D-pad indexes to this episode so TV selection remains centered here
    for (let r = 0; r < sectionRows.length; r++) {
      const colIndex = sectionRows[r].episodes.findIndex((ep) => ep.id === episode.id);
      if (colIndex !== -1) {
        setActiveRow(r);
        setActiveCol(colIndex);
        break;
      }
    }
  };

  // Auto-scroll to last played episode card on mount or when navigation/filters change
  useEffect(() => {
    if (lastPlayedId) {
      const timer = setTimeout(() => {
        const cardElem = document.getElementById(`episode-card-${lastPlayedId}`);
        if (cardElem) {
          cardElem.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center",
          });
        }
      }, 400); // 400ms delay to ensure DOM and slider layouts are fully settled
      return () => clearTimeout(timer);
    }
  }, [lastPlayedId, currentTab, selectedYear, selectedBrand, sectionRows]);

  // Skip / Auto-binge next episode callback
  const handlePlayNextEpisode = useCallback(() => {
    if (!activeVideo) return;
    const currentIndex = episodesData.findIndex((ep) => ep.id === activeVideo.id);
    if (currentIndex !== -1 && currentIndex + 1 < episodesData.length) {
      setActiveVideo(episodesData[currentIndex + 1]);
    } else {
      setActiveVideo(null);
    }
  }, [activeVideo]);

  // Save/Unsave interactions
  const handleToggleFavorite = useCallback((episode: Episode, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setFavorites((prev) =>
      prev.includes(episode.id) ? prev.filter((id) => id !== episode.id) : [...prev, episode.id]
    );
  }, []);

  const handleToggleSeen = useCallback((episode: Episode, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setSeen((prev) =>
      prev.includes(episode.id) ? prev.filter((id) => id !== episode.id) : [...prev, episode.id]
    );
  }, []);

  // Clear progress log entirely to test watch logic easily
  const resetAllProgressData = () => {
    if (window.confirm("¿Seguro que deseas reiniciar tu progreso y lista de reproducción?")) {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && (key.startsWith("wwf_progress_") || key.startsWith("wwf_favorites") || key.startsWith("wwf_seen"))) {
          localStorage.removeItem(key);
        }
      }
      setFavorites([]);
      setSeen([]);
      setWatchHistory({});
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col font-sans selection:bg-red-600 selection:text-white">
      
      {/* WWF Styled Header bar */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        tvModeActive={tvModeActive}
        setTvModeActive={setTvModeActive}
        favoriteCount={favorites.length}
        selectedBrand={selectedBrand}
        setSelectedBrand={setSelectedBrand}
      />



      {/* MAIN CONTAINER BODY */}
      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-8 py-6 w-full flex flex-col gap-8 md:gap-10">
        
        {/* MONTH SELECTOR BAR (TV-Inspired dial with micro-interactivity) */}
        {currentTab !== "favoritos" && (
          <div className="bg-[#121212]/30 border border-white/5 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 select-none">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 bg-red-650 rounded-full animate-ping shrink-0" />
              <div className="text-left">
                <span className="text-[9px] text-white/40 font-mono tracking-widest font-bold block uppercase">SINTONIZADOR DE MESES</span>
                <span className="text-xs font-black text-white uppercase italic tracking-tighter">
                  {selectedYear ? `Meses de la Temporada ${selectedYear}` : "Sintonizar Mes (Todos los años)"}
                </span>
              </div>
            </div>

            {/* Scrollable Month list wrapper */}
            <div className="flex-1 max-w-full lg:max-w-4xl overflow-x-auto scrollbar-none flex items-center gap-1.5 py-1">
              <button
                id="btn-month-all"
                onClick={() => setSelectedMonth(null)}
                className={`text-[11px] px-3.5 py-1.5 font-bold uppercase rounded-lg border cursor-pointer transition-all shrink-0 ${
                  selectedMonth === null
                    ? "bg-red-650 text-white border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)] scale-102 font-black"
                    : "bg-white/5 border-white/5 text-white/55 hover:text-white hover:bg-white/10 hover:border-white/10"
                }`}
              >
                Todos
              </button>

              {[
                { name: "Enero", abbrev: "Ene" },
                { name: "Febrero", abbrev: "Feb" },
                { name: "Marzo", abbrev: "Mar" },
                { name: "Abril", abbrev: "Abr" },
                { name: "Mayo", abbrev: "May" },
                { name: "Junio", abbrev: "Jun" },
                { name: "Julio", abbrev: "Jul" },
                { name: "Agosto", abbrev: "Ago" },
                { name: "Septiembre", abbrev: "Sep" },
                { name: "Octubre", abbrev: "Oct" },
                { name: "Noviembre", abbrev: "Nov" },
                { name: "Diciembre", abbrev: "Dic" }
              ].map((m, index) => {
                const isActive = selectedMonth === index;
                return (
                  <button
                    key={index}
                    id={`btn-month-${index}`}
                    onClick={() => setSelectedMonth(index)}
                    className={`text-[11px] px-3.5 py-1.5 font-bold uppercase rounded-lg border cursor-pointer transition-all shrink-0 ${
                      isActive
                        ? "bg-red-650 text-white border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)] scale-102 font-black"
                        : "bg-white/5 border-white/5 text-white/50 hover:text-white hover:bg-white/10 hover:border-white/10"
                    }`}
                  >
                    <span className="sm:hidden">{m.abbrev}</span>
                    <span className="hidden sm:inline">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Search Suggestion/Feedback Banner if active */}
        {searchQuery && (
          <div className="bg-[#121212] border border-white/10 p-4 rounded-xl flex items-center justify-between text-left">
            <div>
              <span className="text-[10px] text-white/40 font-mono tracking-wider font-bold">RESULTADOS DE LA BÚSQUEDA</span>
              <h3 className="font-sans font-black text-white text-base mt-0.5 uppercase italic">
                Encontrados <span className="text-red-500">{filteredEpisodes.length}</span> shows con "<span className="text-red-400">{searchQuery}</span>"
              </h3>
            </div>
            
            <button
              id="clear-search-results-btn"
              onClick={() => setSearchQuery("")}
              className="text-xs px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer transition-colors"
            >
              Limpiar Búsqueda
            </button>
          </div>
        )}

        {/* ACTIVE RAILS GROUP (SECTIONS PORTRAYED IN HORIZONTAL OR MATRIX SCROLLS) */}
        {sectionRows.length > 0 ? (
          <section className="flex flex-col gap-10">
            {sectionRows.map((row, rowIndex) => (
              <div key={row.id} className="flex flex-col text-left group/row">
                
                {/* Header of dynamic row category */}
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-white/5 pb-2.5 mb-4">
                  <div className="flex items-center gap-2">
                    {row.id === "row-continue-watching" && <Flame className="w-4.5 h-4.5 text-orange-500" />}
                    {row.id === "row-favorites" && <Heart className="w-4.5 h-4.5 text-red-500" />}
                    <h2 className="text-xl sm:text-2xl font-black italic uppercase tracking-tighter text-white select-none">
                      {row.title}
                    </h2>
                  </div>
                  {row.description && (
                    <span className="text-xs text-white/40 block font-normal leading-normal">
                      {row.description}
                    </span>
                  )}
                </div>

                {/* HORIZONTAL CAROUSEL OF EPISODES */}
                <div className="relative">
                  {/* Left Scroll Button */}
                  <button
                    onClick={() => {
                      const el = document.getElementById(`slider-${row.id}`);
                      if (el) el.scrollBy({ left: -450, behavior: "smooth" });
                    }}
                    className="absolute left-1 lg:-left-6 top-[40%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#121212]/90 hover:bg-red-600 border border-white/10 hover:border-red-500 text-white hover:text-white flex items-center justify-center cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.6)] backdrop-blur-md opacity-100 lg:opacity-0 lg:group-hover/row:opacity-100 hover:scale-105 active:scale-95 transition-all duration-200"
                    aria-label="Desplazar a la izquierda"
                    title="Anterior"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div
                    id={`slider-${row.id}`}
                    className="overflow-x-auto pb-4 pt-1 flex gap-4 scrollbar-none scroll-smooth"
                  >
                    {row.episodes.map((episode, colIndex) => {
                      const isFocused =
                        tvModeActive &&
                        activeRow === rowIndex &&
                        activeCol === colIndex;

                      const progressObj = watchHistory[episode.id];

                      return (
                        <EpisodeCard
                          key={`${row.id}-${episode.id}`}
                          episode={episode}
                          isFocused={isFocused}
                          isFavorite={favorites.includes(episode.id)}
                          isSeen={seen.includes(episode.id)}
                          watchedProgress={progressObj}
                          onPlay={handlePlayEpisode}
                          onToggleFavorite={handleToggleFavorite}
                          onToggleSeen={handleToggleSeen}
                          tvMode={tvModeActive}
                        />
                      );
                    })}
                  </div>

                  {/* Right Scroll Button */}
                  <button
                    onClick={() => {
                      const el = document.getElementById(`slider-${row.id}`);
                      if (el) el.scrollBy({ left: 450, behavior: "smooth" });
                    }}
                    className="absolute right-1 lg:-right-6 top-[40%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#121212]/90 hover:bg-red-600 border border-white/10 hover:border-red-500 text-white hover:text-white flex items-center justify-center cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.6)] backdrop-blur-md opacity-100 lg:opacity-0 lg:group-hover/row:opacity-100 hover:scale-105 active:scale-95 transition-all duration-200"
                    aria-label="Desplazar a la derecha"
                    title="Siguiente"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

              </div>
            ))}
          </section>
        ) : (
          /* EMPTY FALLBACK STATES FOR BETTER ACCESSIBILITY */
          <div className="py-20 flex flex-col items-center justify-center text-center max-w-md mx-auto select-none">
            <div className="bg-[#121212] border border-white/10 p-6 rounded-2xl">
              <span className="text-4xl">📭</span>
              <h3 className="font-sans font-black text-white text-base mt-4 uppercase italic">
                {currentTab === "favoritos" ? "Tu lista está vacía" : "Señal sin Resultados"}
              </h3>
              <p className="text-white/40 text-xs mt-2 leading-relaxed">
                {currentTab === "favoritos"
                  ? "Agrega tus episodios favoritos de RAW y SmackDown pulsando el corazón ❤️ en las tarjetas para guardarlos aquí."
                  : "Prueba a cambiar tus filtros de búsqueda, seleccionar otro año en la barra superior o sintonizar otro show de televisión."}
              </p>
              
              {currentTab === "favoritos" ? (
                <button
                  id="tab-inicio-btn-fallback"
                  onClick={() => setCurrentTab("inicio")}
                  className="mt-6 px-4 py-2 bg-red-650 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                >
                  Explorar la Programación
                </button>
              ) : (
                <button
                  id="clear-all-filters-fallback"
                  onClick={() => {
                    setSelectedYear(null);
                    setSelectedMonth(null);
                    setSelectedBrand("Todos");
                    setSearchQuery("");
                  }}
                  className="mt-6 px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer border border-white/10"
                >
                  Limpiar Todos los Filtros
                </button>
              )}
            </div>
          </div>
        )}

        {/* SYSTEM SETUP & DIAGNOSTICS CONTROL PANEL */}
        <div className="border-t border-white/10 pt-8 mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left select-none">
          <div>
            <span className="text-[10px] text-white/40 font-mono tracking-widest uppercase block font-bold">WRESTLE VAULT • PANEL DE CONTROL LOCAL</span>
            <span className="text-[11px] text-white/50 mt-1 block max-w-md">
              Gestiona los datos locales guardados en tu navegador, limpia tu historial de visualización o restablece tu base de progreso.
            </span>
          </div>

          <button
            id="reset-dashboard-data-btn"
            onClick={resetAllProgressData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:text-red-500 hover:border-red-500/40 text-xs font-bold uppercase tracking-wide transition-all duration-200 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reiniciar Progreso</span>
          </button>
        </div>

      </main>

      {/* SLEEK PROFESSIONAL METALLIC FOOTER CHROME */}
      <footer className="bg-[#0A0A0A] border-t border-white/10 py-10 px-4 text-center mt-20 select-none font-sans">
        <div className="max-w-7xl mx-auto flex flex-col items-center gap-2.5">
          <div className="flex items-center gap-2 text-zinc-300 font-bold text-sm tracking-wider">
            <div className="w-6 h-6 bg-red-600 flex items-center justify-center font-black italic rounded text-white shadow-[0_0_8px_#ef4444] text-[10px]">
              W
            </div>
            <span className="text-white font-sans font-black tracking-tight italic text-xs uppercase">WRESTLE VAULT ESPAÑA</span>
          </div>
          <p className="text-[10px] text-white/30 font-mono uppercase tracking-wider">
            © 2026 Wrestle Vault España • Archivo Digital Histórico • Todos los derechos reservados
          </p>
        </div>
      </footer>

      {/* GORGEOUS CINEMATIC RETRO VIDEO MODAL */}
      {activeVideo && (
        <VideoPlayer
          episode={activeVideo}
          onClose={() => {
            setActiveVideo(null);
            // Re-sync progress maps immediately
            reloadHistoryState();
          }}
          onPlayNext={handlePlayNextEpisode}
          playlist={filteredEpisodes}
          isSeen={seen.includes(activeVideo.id)}
          onToggleSeen={handleToggleSeen}
        />
      )}

    </div>
  );
}
