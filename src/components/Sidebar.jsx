import React from 'react';
import { Type, CheckSquare, List, Circle, Shield, MousePointer2 } from 'lucide-react';

const fieldTypes = [
  { id: 'text', label: 'Texto', icon: Type, color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'checkbox', label: 'Casilla', icon: CheckSquare, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { id: 'select', label: 'Menú', icon: List, color: 'text-purple-600', bg: 'bg-purple-50' },
];

const Sidebar = ({ onAddField }) => {
  return (
    <aside className="w-56 bg-white border-r flex flex-col z-20 shadow-sm overflow-hidden">
      <div className="p-6 border-b">
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1.5 bg-blue-600 rounded-lg text-white">
            <Shield size={18} />
          </div>
          <span className="font-bold text-lg tracking-tight">Herramientas</span>
        </div>
        <p className="text-xs text-slate-500 font-medium">Haz clic para añadir campos</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <h3 className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Campos de Formulario</h3>
        
        {fieldTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => onAddField(type.id)}
            className="w-full flex items-center gap-3 p-3 rounded-xl border border-transparent hover:border-slate-200 hover:bg-slate-50 transition-all group"
          >
            <div className={`p-2 rounded-lg ${type.bg} ${type.color} group-hover:scale-110 transition-transform`}>
              <type.icon size={18} />
            </div>
            <span className="text-sm font-semibold text-slate-700">{type.label}</span>
          </button>
        ))}
      </div>

      <div className="p-4 border-t bg-slate-50/50">
        <div className="p-4 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
          <h4 className="text-sm font-bold mb-1 flex items-center gap-2">
            <MousePointer2 size={14} />
            Tip Pro
          </h4>
          <p className="text-[11px] opacity-90 leading-relaxed">
            Puedes redimensionar cualquier campo arrastrando la esquina inferior derecha.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;