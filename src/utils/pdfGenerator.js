import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export const generatePDFForm = async (originalBuffer, fields, displayScale = 1.5, finalFileName = "documento_editado") => {
  const pdfDoc = await PDFDocument.load(originalBuffer);
  const form = pdfDoc.getForm();
  const pages = pdfDoc.getPages();

  // Cargar fuentes estándar
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  for (const f of fields) {
    const page = pages[f.pageIndex];
    const { width, height } = page.getSize();

    // Convertir de píxeles visuales a puntos PDF
    const pdfX = f.x / displayScale;
    const pdfYVisual = f.y / displayScale;
    const pdfW = f.w / displayScale;
    const pdfH = f.h / displayScale;

    // Ajuste de coordenadas: pdf-lib usa el origen (0,0) en la esquina inferior izquierda
    const y = height - pdfYVisual - pdfH;

    try {
      if (['text', 'email', 'number', 'date'].includes(f.type)) {
        const textField = form.createTextField(f.name);
        if (f.placeholder) textField.setPlaceholderText(f.placeholder);
        if (f.required) textField.markAsRequired();
        
        textField.addToPage(page, { 
          x: pdfX, 
          y, 
          width: pdfW, 
          height: pdfH,
          textColor: hexToRgb(f.color),
          borderWidth: 0,
          borderColor: rgb(1, 1, 1),
          font: helveticaFont
        });
        
        textField.setFontSize(f.fontSize);

      } else if (f.type === 'checkbox' || f.type === 'radio') {
        const checkBox = form.createCheckBox(f.name);
        if (f.required) checkBox.markAsRequired();
        checkBox.addToPage(page, { 
          x: pdfX, 
          y, 
          width: pdfW, 
          height: pdfH,
          borderWidth: 0,
          borderColor: rgb(1, 1, 1)
        });
        
      } else if (f.type === 'select') {
        const dropdown = form.createDropdown(f.name);
        dropdown.setOptions(f.options && f.options.length > 0 ? f.options : ['Opción 1']);
        if (f.required) dropdown.markAsRequired();
        dropdown.addToPage(page, { 
          x: pdfX, 
          y, 
          width: pdfW, 
          height: pdfH,
          borderWidth: 0,
          borderColor: rgb(1, 1, 1)
        });
        dropdown.setFontSize(f.fontSize);
      }
    } catch (error) {
      console.error(`Error creando campo ${f.name}:`, error);
    }
  }

  const pdfBytes = await pdfDoc.save();
  download(pdfBytes, `${finalFileName}.pdf`, "application/pdf");
};

// Helper para colores
function hexToRgb(hex) {
  if (!hex || hex.length < 7) return rgb(0, 0, 0);
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return rgb(r, g, b);
}

function download(data, filename, type) {
  const file = new Blob([data], { type: type });
  const a = document.createElement("a");
  const url = URL.createObjectURL(file);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 0);
}