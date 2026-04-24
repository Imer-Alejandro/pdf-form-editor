import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ChevronLeft, ChevronRight, Download, Upload, Plus, Trash2, Settings2, ZoomIn, ZoomOut, Shield, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import PropertyPanel from './components/PropertyPanel';
import DraggableField from './components/DraggableField';
import { generatePDFForm } from './utils/pdfGenerator';

// Configurar el worker de PDF.js usando el módulo local
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfFileName, setPdfFileName] = useState("");
  const [pdfDoc, setPdfDoc] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [fields, setFields] = useState([]);
  const [selectedFieldId, setSelectedFieldId] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [scale, setScale] = useState(1.5);
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });

  const resetEditor = () => {
    if (hasUnsavedChanges) {
      if (!window.confirm("Tienes cambios sin guardar. ¿Estás seguro de que quieres cerrar este documento y empezar uno nuevo?")) {
        return;
      }
    }
    setPdfFile(null);
    setPdfDoc(null);
    setFields([]);
    setPdfFileName("");
    setCurrentPage(1);
    setNumPages(0);
    setHasUnsavedChanges(false);
  };

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const renderTaskRef = useRef(null); // Para cancelar tareas previas

  // Implementación EXACTA del requisito de salida
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        return (e.returnValue = "Tienes cambios sin guardar");
      }
    };
    window.onbeforeunload = handleBeforeUnload;
    return () => (window.onbeforeunload = null);
  }, [hasUnsavedChanges]);

  const renderPage = useCallback(async (pageNum, pdf) => {
    if (!pdf || !canvasRef.current) return;

    // Cancelar cualquier renderizado en curso
    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
    }

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    canvas.height = viewport.height;
    canvas.width = viewport.width;
    setPageSize({ width: viewport.width, height: viewport.height });

    const renderContext = {
      canvasContext: context,
      viewport: viewport
    };

    const renderTask = page.render(renderContext);
    renderTaskRef.current = renderTask;

    try {
      await renderTask.promise;
      renderTaskRef.current = null;
    } catch (err) {
      if (err.name !== 'RenderingCancelledException') {
        console.error(err);
      }
    }
  }, [scale]);

  const onFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPdfFileName(file.name.replace('.pdf', ''));
    const arrayBuffer = await file.arrayBuffer();
    setPdfFile(arrayBuffer);

    // Usar una copia (.slice) para pdfjs para evitar que el buffer original se "desprenda" (detach)
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer.slice(0) });
    const pdf = await loadingTask.promise;
    setPdfDoc(pdf);
    setNumPages(pdf.numPages);
    setCurrentPage(1);
    renderPage(1, pdf);
  };

  useEffect(() => {
    if (pdfDoc) {
      renderPage(currentPage, pdfDoc);
    }
  }, [currentPage, pdfDoc, renderPage]);

  const addField = (type) => {
    const newField = {
      id: Date.now(),
      type,
      x: 50, y: 50, w: 150, h: 32,
      pageIndex: currentPage - 1,
      name: `${type}_${Math.random().toString(36).substr(2, 5)}`, // Nombre único aleatorio
      fontSize: 12,
      color: '#000000',
      fontFamily: 'Helvetica',
      required: false,
      placeholder: '',
      options: type === 'select' ? ['Opción 1', 'Opción 2'] : []
    };
    setFields([...fields, newField]);
    setSelectedFieldId(newField.id);
    setHasUnsavedChanges(true);
  };

  const updateField = (id, updates) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));
    setHasUnsavedChanges(true);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      <Sidebar onAddField={addField} />

      <main className="flex-1 flex flex-col min-w-0 bg-slate-100/50">
        <header className="h-16 border-b bg-white/90 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 group cursor-pointer shrink-0">

            </div>

            {pdfDoc && (
              <>
                <div className="h-6 w-px bg-slate-200 mx-1 shrink-0" />

                <div className="flex items-center gap-4 shrink-0">
                  {/* Navegación de páginas */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="w-8 h-8 flex items-center justify-center bg-slate-50 hover:bg-white border border-slate-200 rounded-lg transition-all disabled:opacity-30 shadow-sm"
                    >
                      <ChevronLeft size={16} className="text-slate-600" />
                    </button>
                    <div className="flex flex-col items-center min-w-[70px]">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Pág.</span>
                      <span className="text-xs font-bold text-slate-700">{currentPage} / {numPages}</span>
                    </div>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, numPages))}
                      disabled={currentPage === numPages}
                      className="w-8 h-8 flex items-center justify-center bg-slate-50 hover:bg-white border border-slate-200 rounded-lg transition-all disabled:opacity-30 shadow-sm"
                    >
                      <ChevronRight size={16} className="text-slate-600" />
                    </button>
                  </div>

                  <div className="h-6 w-px bg-slate-200 shrink-0" />

                  {/* Controles de Zoom */}
                  <div className="flex items-center gap-2 bg-slate-100/50 p-0.5 rounded-xl border border-slate-200">
                    <button
                      onClick={() => setScale(prev => Math.max(0.5, prev - 0.25))}
                      className="w-7 h-7 flex items-center justify-center hover:bg-white hover:text-blue-600 rounded-lg transition-all text-slate-500 shadow-none hover:shadow-sm"
                    >
                      <ZoomOut size={14} />
                    </button>
                    <span className="text-[10px] font-bold w-10 text-center text-slate-600">{Math.round(scale * 100)}%</span>
                    <button
                      onClick={() => setScale(prev => Math.min(3, prev + 0.25))}
                      className="w-7 h-7 flex items-center justify-center hover:bg-white hover:text-blue-600 rounded-lg transition-all text-slate-500 shadow-none hover:shadow-sm"
                    >
                      <ZoomIn size={14} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {pdfFile && (
              <button 
                onClick={resetEditor}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                title="Cerrar y descartar cambios"
              >
                <X size={14} />
                Cerrar
              </button>
            )}
            {!pdfFile ? (
              <label className="btn-primary px-8 py-3 cursor-pointer">
                <Upload size={18} strokeWidth={2.5} />
                Subir Documento
                <input type="file" accept=".pdf" onChange={onFileChange} className="hidden" />
              </label>
            ) : (
              <button
                onClick={async () => {
                  const shortId = Math.random().toString(36).substr(2, 4);
                  await generatePDFForm(pdfFile, fields, scale, `${pdfFileName}_editado_${shortId}`);
                  setHasUnsavedChanges(false);
                }}
                className="btn-primary px-8 py-3 group whitespace-nowrap"
              >
                <Download size={18} strokeWidth={2.5} className="group-hover:translate-y-0.5 transition-transform" />
                Finalizar y Guardar
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-12 flex justify-center scroll-smooth">
          {!pdfFile ? (
            <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto text-center animate-in">
              <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mb-6 text-blue-600 shadow-inner">
                <Upload size={40} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Empieza por subir un PDF</h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                Selecciona el documento PDF que deseas convertir en un formulario interactivo.
                Podrás añadir campos de texto, checkboxes y más.
              </p>
              <label className="btn-primary cursor-pointer px-10 py-4 text-lg">
                <Plus size={22} />
                Seleccionar Archivo
                <input type="file" accept=".pdf" onChange={onFileChange} className="hidden" />
              </label>
            </div>
          ) : (
            <div
              ref={containerRef}
              className="relative shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white rounded-sm mb-10 transition-transform duration-500"
              style={{ width: pageSize.width, height: pageSize.height }}
            >
              <canvas ref={canvasRef} className="rounded-sm shadow-sm" />

              <div className="absolute inset-0 pointer-events-none">
                {fields
                  .filter(f => f.pageIndex === currentPage - 1)
                  .map(field => (
                    <DraggableField
                      key={field.id}
                      field={field}
                      isSelected={selectedFieldId === field.id}
                      onSelect={() => setSelectedFieldId(field.id)}
                      onUpdate={(updates) => updateField(field.id, updates)}
                    />
                  ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <PropertyPanel
        selectedField={fields.find(f => f.id === selectedFieldId)}
        onUpdate={(updates) => updateField(selectedFieldId, updates)}
        onDelete={() => {
          setFields(fields.filter(f => f.id !== selectedFieldId));
          setSelectedFieldId(null);
        }}
      />
    </div>
  );
}

export default App;