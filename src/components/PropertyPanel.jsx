import React from 'react';
import { Settings2, Trash2, Type, AlertCircle } from 'lucide-react';

const InputGroup = ({ label, children }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</label>
    {children}
  </div>
);

const PropertyPanel = ({ selectedField, onUpdate, onDelete }) => {
  if (!selectedField) {
    return (
      <aside className="w-80 bg-white border-l flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4 border border-dashed border-slate-200">
          <Settings2 size={32} />
        </div>
        <h3 className="font-bold text-slate-800 mb-2">Sin selección</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Selecciona un elemento en el lienzo para editar sus propiedades.
        </p>
      </aside>
    );
  }

  return (
    <aside className="w-80 bg-white border-l flex flex-col z-20 shadow-sm overflow-hidden animate-in">
      <div className="p-6 border-b flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-slate-800 rounded-lg text-white">
            <Settings2 size={16} />
          </div>
          <span className="font-bold text-slate-800 tracking-tight">Propiedades</span>
        </div>
        <button 
          onClick={onDelete}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="Eliminar campo"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <InputGroup label="Información General">
          <div className="space-y-3">
            <div className="relative">
              <Type size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={selectedField.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium"
                placeholder="Nombre del campo"
              />
            </div>
            <input
              type="text"
              value={selectedField.placeholder || ''}
              onChange={(e) => onUpdate({ placeholder: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="Placeholder (opcional)"
            />
            <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
              <input
                type="checkbox"
                checked={selectedField.required}
                onChange={(e) => onUpdate({ required: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-semibold text-slate-700">Campo Obligatorio</span>
            </label>
          </div>
        </InputGroup>

        <InputGroup label="Posición y Tamaño">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">X</span>
              <input
                type="number"
                value={Math.round(selectedField.x)}
                onChange={(e) => onUpdate({ x: parseInt(e.target.value) })}
                className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 transition-all"
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">Y</span>
              <input
                type="number"
                value={Math.round(selectedField.y)}
                onChange={(e) => onUpdate({ y: parseInt(e.target.value) })}
                className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 transition-all"
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">W</span>
              <input
                type="number"
                value={Math.round(selectedField.w)}
                onChange={(e) => onUpdate({ w: parseInt(e.target.value) })}
                className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 transition-all"
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">H</span>
              <input
                type="number"
                value={Math.round(selectedField.h)}
                onChange={(e) => onUpdate({ h: parseInt(e.target.value) })}
                className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 transition-all"
              />
            </div>
          </div>
        </InputGroup>

        <InputGroup label="Estilo de Texto">
          <div className="space-y-3">
            <div className="flex gap-3">
              <input
                type="number"
                value={selectedField.fontSize}
                onChange={(e) => onUpdate({ fontSize: parseInt(e.target.value) })}
                className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 transition-all"
                placeholder="Tamaño fuente"
              />
              <input
                type="color"
                value={selectedField.color}
                onChange={(e) => onUpdate({ color: e.target.value })}
                className="w-12 h-10 p-1 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer"
              />
            </div>
            <select
              value={selectedField.fontFamily}
              onChange={(e) => onUpdate({ fontFamily: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 transition-all appearance-none font-medium"
            >
              <option value="Helvetica">Helvetica</option>
              <option value="Times-Roman">Times New Roman</option>
              <option value="Courier">Courier</option>
            </select>
          </div>
        </InputGroup>

        {selectedField.type === 'select' && (
          <InputGroup label="Opciones del Menú">
            <div className="space-y-2">
              {(selectedField.options || []).map((opt, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const newOpts = [...selectedField.options];
                      newOpts[idx] = e.target.value;
                      onUpdate({ options: newOpts });
                    }}
                    className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500"
                  />
                  <button 
                    onClick={() => {
                      const newOpts = selectedField.options.filter((_, i) => i !== idx);
                      onUpdate({ options: newOpts });
                    }}
                    className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => onUpdate({ options: [...(selectedField.options || []), `Opción ${(selectedField.options?.length || 0) + 1}`] })}
                className="w-full py-2 border-2 border-dashed border-slate-200 rounded-xl text-xs font-bold text-slate-400 hover:border-blue-300 hover:text-blue-500 transition-all"
              >
                + Añadir Opción
              </button>
            </div>
          </InputGroup>
        )}
      </div>

      <div className="p-6 bg-slate-50 border-t">
        <div className="flex gap-2 text-amber-600 bg-amber-50 p-3 rounded-xl border border-amber-100">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <p className="text-[10px] leading-tight font-medium">
            Los cambios se reflejarán inmediatamente en la vista previa del documento.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default PropertyPanel;