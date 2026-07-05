"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Plus, BellRing, Settings, Lightbulb, Save, Edit2 } from "lucide-react";
import { cn } from "@/lib/utils";

// --- SKUEOMORPHIC UI COMPONENTS ---
const PushPin = ({ color = "red" }: { color?: string }) => {
  const bgColors: any = {
    red: "bg-red-500",
    blue: "bg-blue-500",
    green: "bg-emerald-500",
    purple: "bg-purple-500"
  };
  return (
    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center drop-shadow-md">
      <div className={cn("w-4 h-4 rounded-full shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3)]", bgColors[color] || bgColors.red)} />
      <div className="w-1 h-3 bg-gradient-to-b from-slate-300 to-slate-400 shadow-sm" />
      <div className="w-0.5 h-2 bg-slate-500 rounded-b-full -mt-0.5" />
    </div>
  );
};

const EditableContent = ({ initialContent, onSave }: { initialContent: string, onSave: (val: string) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [val, setVal] = useState(initialContent);

  if (isEditing) {
    return (
      <div className="flex flex-col w-full h-full gap-2 relative z-50">
        <textarea 
          autoFocus
          className="w-full h-full bg-transparent resize-none outline-none font-bold text-slate-800"
          style={{ fontFamily: 'var(--font-handwriting)', fontSize: '1.25rem', lineHeight: '1.5' }}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              setIsEditing(false);
              onSave(val);
            }
          }}
        />
        <button onClick={() => { setIsEditing(false); onSave(val); }} className="absolute -bottom-4 right-0 p-1 bg-white/50 rounded hover:bg-white"><Save size={14}/></button>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-full font-bold text-slate-800 cursor-text group relative"
      style={{ fontFamily: 'var(--font-handwriting)', fontSize: '1.25rem', lineHeight: '1.5' }}
      onClick={() => setIsEditing(true)}
    >
      {val}
      <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <Edit2 size={12} className="text-slate-400" />
      </div>
    </div>
  );
};

const PostIt = ({
  card,
  onDragEnd,
  onContentChange,
  className
}: {
  card: any,
  onDragEnd: (id: string, x: number, y: number) => void,
  onContentChange: (id: string, title: string) => void,
  className?: string
}) => {
  const m = card.metadata || {};
  const bgColors: any = {
    yellow: "bg-[#FFF9B1]",
    pink: "bg-[#FCE4EC]",
    blue: "bg-[#E3F2FD]",
    purple: "bg-[#F3E5F5]",
    green: "bg-[#E8F5E9]",
    white: "bg-white"
  };

  const isReminder = m.card_type === 'reminder';

  return (
    <motion.div
      drag
      dragMomentum={false}
      onDragEnd={(e, info) => {
        // optimistically we just send the offset delta + current
        onDragEnd(card.id, (m.x_position || 0) + info.offset.x, (m.y_position || 0) + info.offset.y);
      }}
      initial={{ x: m.x_position || 0, y: m.y_position || 0, rotate: m.rotation || "0deg" }}
      animate={{ x: m.x_position || 0, y: m.y_position || 0 }}
      whileDrag={{ scale: 1.05, zIndex: 50, cursor: "grabbing" }}
      className={cn(
        "absolute w-52 min-h-[200px] p-5 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.15)] flex flex-col cursor-grab text-slate-800 pointer-events-auto",
        bgColors[m.color] || bgColors.yellow,
        className
      )}
      style={{ zIndex: m.z_index || 10 }}
    >
      <PushPin color={m.pin_color || "red"} />
      <div className="absolute bottom-0 right-0 w-8 h-8 bg-black/5 rounded-tl-3xl rounded-br-lg pointer-events-none" />
      
      {isReminder && (
        <div className="flex items-center gap-1 mb-2 text-emerald-700 bg-emerald-100 w-max px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
          <BellRing size={10} /> Recordatorio
        </div>
      )}
      
      {m.card_type === 'idea' && (
        <div className="flex items-center gap-1 mb-2 text-purple-700 bg-purple-100 w-max px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
          <Lightbulb size={10} /> Idea
        </div>
      )}

      <div className="flex-1 mt-2 overflow-hidden" onPointerDownCapture={e => e.stopPropagation()}>
        <EditableContent 
          initialContent={card.title} 
          onSave={(val) => onContentChange(card.id, val)}
        />
      </div>

      {isReminder && m.reminder_date && (
        <div className="mt-2 text-xs font-bold text-red-500 uppercase">
          Vence: {new Date(m.reminder_date).toLocaleDateString()}
        </div>
      )}
    </motion.div>
  );
};

export default function PizarraPage() {
  const [board, setBoard] = useState<any>(null);
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBoard();
  }, []);

  const fetchBoard = async () => {
    try {
      const res = await fetch("/api/kanban/board?type=personal");
      const data = await res.json();
      if (data.success) {
        setBoard(data.data);
        if (data.data.cards && data.data.cards.length > 0) {
          setCards(data.data.cards);
        } else if (process.env.NODE_ENV === "development") {
          // AUTO CREATE DEMO DATA
          createDemoNotes(data.data.id);
        } else {
          setCards([]);
        }
      }
    } catch (e) {
      console.error("Failed to fetch personal board", e);
    } finally {
      setLoading(false);
    }
  };

  const createDemoNotes = async (boardId: string) => {
    const demos = [
      { title: "Extensión de Pepa 2000", type: "reminder", x: 150, y: 150 },
      { title: "Llamar a proveedor", type: "postit", x: 400, y: 180 },
      { title: "Revisar presupuesto junio", type: "idea", x: 650, y: 140 }
    ];
    let created = [];
    for (let d of demos) {
      const metadata = {
        card_type: d.type,
        color: d.type === "idea" ? "purple" : (d.type === "reminder" ? "green" : "yellow"),
        pin_color: "red",
        x_position: d.x,
        y_position: d.y,
        width: 220,
        height: 180,
        rotation: `${(Math.random() * 6 - 3).toFixed(1)}deg`,
        z_index: 10,
        is_pinned: false,
        is_private_override: false,
        reminder_date: d.type === "reminder" ? new Date(Date.now() + 86400000 * 3).toISOString() : null
      };
      try {
        const r = await fetch("/api/kanban/personal/cards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ board_id: boardId, title: d.title, metadata })
        });
        const json = await r.json();
        if (json.success) created.push(json.data);
      } catch (e) {}
    }
    setCards(created);
  };

  const handleCreateNote = async (type: "postit" | "idea" | "reminder") => {
    if (!board) return;
    
    // random position in center-ish
    const x = Math.floor(Math.random() * 200) + 100;
    const y = Math.floor(Math.random() * 200) + 100;
    const rot = `${(Math.random() * 6 - 3).toFixed(1)}deg`;
    
    let metadata: any = {
      card_type: type === 'idea' ? 'idea' : (type === 'reminder' ? 'reminder' : 'postit'),
      color: type === 'idea' ? 'purple' : (type === 'reminder' ? 'green' : 'yellow'),
      pin_color: "red",
      x_position: x,
      y_position: y,
      width: 220,
      height: 180,
      rotation: rot,
      z_index: cards.length + 10,
      is_pinned: false,
      is_private_override: false
    };

    if (type === 'reminder') {
      metadata.reminder_date = new Date().toISOString();
    }

    const tempId = `temp-${Date.now()}`;
    const newCard = { id: tempId, title: "Nueva " + type, metadata, board_id: board.id };
    
    // Optimistic
    setCards([...cards, newCard]);

    try {
      const res = await fetch("/api/kanban/personal/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ board_id: board.id, title: newCard.title, metadata })
      });
      const data = await res.json();
      if (data.success) {
        setCards(prev => prev.map(c => c.id === tempId ? data.data : c));
      } else {
        setCards(prev => prev.filter(c => c.id !== tempId));
      }
    } catch(e) {
      setCards(prev => prev.filter(c => c.id !== tempId));
    }
  };

  const handleDragEnd = async (id: string, x: number, y: number) => {
    // Optimistic
    setCards(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, metadata: { ...c.metadata, x_position: x, y_position: y } };
      }
      return c;
    }));

    // Save
    try {
      await fetch("/api/kanban/personal/cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, metadata: { x_position: x, y_position: y } })
      });
    } catch(e) {
      console.error("Failed to save position", e);
    }
  };

  const handleContentChange = async (id: string, title: string) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, title } : c));
    try {
      await fetch("/api/kanban/personal/cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, title })
      });
    } catch(e) {
      console.error("Failed to save title", e);
    }
  };

  if (loading) return <div className="p-8">Cargando tu tablón personal...</div>;

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 relative overflow-hidden" 
         style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cork-board.png")' }}>
      
      {/* HEADER */}
      <div className="absolute top-0 w-full z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative">
            <PushPin color="purple" />
          </div>
          <div className="ml-4">
            <div className="flex items-center gap-2 mt-2">
              <h1 className="text-xl font-black text-slate-800 uppercase tracking-widest" style={{ fontFamily: 'var(--font-modern)' }}>Mi Tablón</h1>
              <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">Tablón personal</span>
              <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">Privado 🔒</span>
            </div>
            <p className="text-xs font-medium text-slate-500 mt-1">Tu espacio personal para ideas, recordatorios y notas importantes</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={() => handleCreateNote('postit')} className="p-2 bg-yellow-100 hover:bg-yellow-200 text-yellow-700 rounded flex items-center gap-2 px-4 text-xs font-bold transition-colors">
            <Plus size={14} /> Nueva nota
          </button>
          <button onClick={() => handleCreateNote('idea')} className="p-2 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded flex items-center gap-2 px-4 text-xs font-bold transition-colors">
            <Lightbulb size={14} /> Escribir idea
          </button>
          <button onClick={() => handleCreateNote('reminder')} className="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded flex items-center gap-2 px-4 text-xs font-bold transition-colors">
            <BellRing size={14} /> Crear recordatorio
          </button>
          <div className="h-6 w-px bg-slate-300 mx-1"></div>
          <button className="p-2 border border-slate-200 bg-white rounded flex items-center gap-2 px-4 text-xs font-bold text-slate-600 hover:bg-slate-50">
            <Settings size={14} /> Configurar tablón
          </button>
        </div>
      </div>

      {/* CANVAS SECTION */}
      <div className="flex-1 relative w-full h-full pt-24 overflow-auto pointer-events-none">
        
        {cards.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-auto">
            <div className="bg-white/80 backdrop-blur p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-sm text-center border border-slate-200">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4 text-yellow-600">
                <Lightbulb size={32} />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Tu tablón está vacío</h2>
              <p className="text-sm text-slate-500 mb-8">Empieza creando una nota, una idea o un recordatorio.</p>
              
              <div className="flex flex-col w-full gap-3">
                <button onClick={() => handleCreateNote('postit')} className="w-full py-2.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-700 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-colors">
                  <Plus size={16} /> Nueva nota
                </button>
                <button onClick={() => handleCreateNote('idea')} className="w-full py-2.5 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-colors">
                  <Lightbulb size={16} /> Escribir idea
                </button>
                <button onClick={() => handleCreateNote('reminder')} className="w-full py-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-colors">
                  <BellRing size={16} /> Crear recordatorio
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative w-[4000px] h-[3000px]">
            {cards.map(card => (
              <PostIt 
                key={card.id} 
                card={card} 
                onDragEnd={handleDragEnd}
                onContentChange={handleContentChange}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
