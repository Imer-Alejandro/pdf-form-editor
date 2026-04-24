import React from 'react';
import { Type, CheckSquare, List, GripHorizontal, Circle } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const DraggableField = ({ field, isSelected, onSelect, onUpdate }) => {
  const handleMouseDown = (e) => {
    e.stopPropagation();
    onSelect();
    
    const startX = e.clientX - field.x;
    const startY = e.clientY - field.y;

    const mouseMove = (moveEvent) => {
      onUpdate({
        x: moveEvent.clientX - startX,
        y: moveEvent.clientY - startY
      });
    };

    const mouseUp = () => {
      window.removeEventListener('mousemove', mouseMove);
      window.removeEventListener('mouseup', mouseUp);
    };

    window.addEventListener('mousemove', mouseMove);
    window.addEventListener('mouseup', mouseUp);
  };

  const Icon = field.type === 'text' ? Type : field.type === 'checkbox' ? CheckSquare : field.type === 'radio' ? Circle : List;

  return (
    <div
      onMouseDown={handleMouseDown}
      className={cn(
        "absolute cursor-move border-2 transition-all group pointer-events-auto",
        isSelected 
          ? "border-blue-500 bg-blue-500/10 ring-4 ring-blue-500/10 z-20" 
          : "border-slate-300 bg-slate-100/50 hover:border-slate-400 z-10"
      )}
      style={{
        left: field.x,
        top: field.y,
        width: field.w,
        height: field.h,
        fontSize: `${field.fontSize}px`,
        color: field.color,
        fontFamily: field.fontFamily,
      }}
    >
      {/* Etiqueta superior */}
      <div className={cn(
        "absolute -top-7 left-[-2px] px-2 py-0.5 rounded-t-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors",
        isSelected ? "bg-blue-600 text-white" : "bg-slate-500 text-white opacity-0 group-hover:opacity-100"
      )}>
        <Icon size={12} />
        {field.name || field.type}
      </div>

      <div className="w-full h-full flex items-center px-2 text-slate-400 select-none overflow-hidden italic truncate">
        {field.placeholder || (field.type === 'text' ? 'Campo de texto...' : field.type)}
      </div>
      
      {/* Handle de redimensionamiento */}
      {isSelected && (
        <div 
          className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-600 border-2 border-white rounded-full cursor-nwse-resize shadow-lg flex items-center justify-center"
          onMouseDown={(e) => {
            e.stopPropagation();
            const startW = e.clientX - field.w;
            const startH = e.clientY - field.h;
            
            const resizeMove = (mE) => {
              onUpdate({ 
                w: Math.max(30, mE.clientX - startW), 
                h: Math.max(20, mE.clientY - startH) 
              });
            };
            
            const resizeUp = () => {
              window.removeEventListener('mousemove', resizeMove);
              window.removeEventListener('mouseup', resizeUp);
            };
            
            window.addEventListener('mousemove', resizeMove);
            window.addEventListener('mouseup', resizeUp);
          }}
        >
          <div className="w-1 h-1 bg-white rounded-full" />
        </div>
      )}
    </div>
  );
};

export default DraggableField;