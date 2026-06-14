import React, { useState } from "react";
import { HelpCircle, ChevronDown, ChevronUp, Keyboard, Gamepad2, Info } from "lucide-react";

export const TVInstructions: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-[#121212] border border-white/10 rounded-2xl p-4 md:p-5 max-w-7xl mx-auto my-3 md:my-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Keyboard className="w-5 h-5 text-red-500 animate-pulse" />
          <div>
            <h3 className="font-sans font-black text-sm md:text-base text-white flex items-center gap-2 uppercase italic">
              <span>Mando de TV Integrado & Atajos</span>
              <span className="bg-red-650/15 border border-red-500/20 text-red-500 text-[9px] uppercase font-bold py-0.5 px-2 rounded font-mono tracking-wider">
                Soporte 10-Foot UI
              </span>
            </h3>
            <p className="text-[11px] md:text-xs text-white/55">
              Usa tu teclado para navegar esta aplicación como en una Smart TV física.
            </p>
          </div>
        </div>
        
        <button
          id="btn-toggle-instructions"
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 px-3 text-[10px] font-black uppercase rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/15 transition-all flex items-center gap-1 cursor-pointer"
        >
          <span>{isOpen ? "Ocultar" : "Mostrar"}</span>
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {isOpen && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-white/5">
          
          <div className="bg-black/50 p-3 rounded-xl border border-white/5">
            <span className="font-mono text-white/40 text-[9px] uppercase block font-bold tracking-wider">NAVEGAR</span>
            <span className="text-sm font-black text-white block mt-1">← ↑ ↓ →</span>
            <span className="text-[10px] text-white/50 block mt-1 font-medium">Teclas de Dirección</span>
          </div>

          <div className="bg-black/50 p-3 rounded-xl border border-white/5">
            <span className="font-mono text-white/40 text-[9px] uppercase block font-bold tracking-wider">PLAY / SELECCIÓN</span>
            <span className="text-sm font-black text-white block mt-1">Enter</span>
            <span className="text-[10px] text-white/50 block mt-1 font-medium">Reproducir clásico</span>
          </div>

          <div className="bg-black/50 p-3 rounded-xl border border-white/5">
            <span className="font-mono text-white/40 text-[9px] uppercase block font-bold tracking-wider">SALIR / ATRÁS</span>
            <span className="text-sm font-black text-white block mt-1">Esc / Backs</span>
            <span className="text-[10px] text-white/50 block mt-1 font-medium">Cierra el vídeo</span>
          </div>

          <div className="bg-black/50 p-3 rounded-xl border border-white/5">
            <span className="font-mono text-white/40 text-[9px] uppercase block font-bold tracking-wider">PANTALLA DE CINE</span>
            <span className="text-sm font-black text-white block mt-1">F / Enter FS</span>
            <span className="text-[10px] text-white/50 block mt-1 font-medium">Pantalla Completa</span>
          </div>

          <div className="bg-black/50 p-3 rounded-xl border border-white/5">
            <span className="font-mono text-white/40 text-[9px] uppercase block font-bold tracking-wider">ASPECTO RETRO</span>
            <span className="text-sm font-black text-white block mt-1">Tecla A</span>
            <span className="text-[10px] text-white/50 block mt-1 font-medium">Forzar Caja 4:3</span>
          </div>

          <div className="bg-black/50 p-3 rounded-xl border border-white/5">
            <span className="font-mono text-white/40 text-[9px] uppercase block font-bold tracking-wider">FILTRO VINTAGE</span>
            <span className="text-sm font-black text-white block mt-1">Tecla C</span>
            <span className="text-[10px] text-white/50 block mt-1 font-medium">Efecto CRT Analógico</span>
          </div>
          
        </div>
      )}
    </div>
  );
};
