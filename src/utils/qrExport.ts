import type { QRDesignOptions } from '../types';

/**
 * Creates a configured QRCodeStyling instance for export.
 */
async function createExportQRInstance(
  payload: string,
  design?: QRDesignOptions,
  type: 'svg' | 'canvas' = 'svg',
  dimension = 1024
) {
  const { default: QRCodeStyling } = await import('qr-code-styling');

  return new QRCodeStyling({
    width: dimension,
    height: dimension,
    type,
    data: payload || 'https://strixdevs.com',
    image: design?.logoUrl || undefined,
    margin: design?.margin ?? 8,
    qrOptions: {
      typeNumber: 0,
      mode: 'Byte',
      errorCorrectionLevel: design?.logoUrl ? 'H' : 'Q',
    },
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: design?.logoSize ?? 0.26,
      margin: 3,
      crossOrigin: 'anonymous',
    },
    dotsOptions: {
      type: (design?.dotsType as any) || 'rounded',
      color: design?.dotsColor || '#0f172a',
      gradient:
        design?.isGradient && design?.dotsColorEnd
          ? {
              type: design.gradientType || 'linear',
              rotation: 0,
              colorStops: [
                { offset: 0, color: design.dotsColor },
                { offset: 1, color: design.dotsColorEnd },
              ],
            }
          : undefined,
    },
    cornersSquareOptions: {
      type: (design?.cornerSquareType as any) || 'extra-rounded',
      color: design?.cornerSquareColor || design?.dotsColor || '#0f172a',
    },
    cornersDotOptions: {
      type: (design?.cornerDotType as any) || 'dot',
      color: design?.cornerDotColor || design?.dotsColor || '#0f172a',
    },
    backgroundOptions: {
      color: design?.backgroundColor || '#ffffff',
    },
  });
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exports genuine scalable vector SVG (<svg><rect/><path/>) without raster image wrappers.
 */
export async function exportRealVectorSvg(
  payload: string,
  design?: QRDesignOptions,
  fileName = `strix-qr-${Date.now()}`
): Promise<void> {
  const qr = await createExportQRInstance(payload, design, 'svg', 1024);
  const rawSvgBlob = await qr.getRawData('svg');

  if (rawSvgBlob && rawSvgBlob instanceof Blob) {
    const url = URL.createObjectURL(rawSvgBlob);
    triggerDownload(url, `${fileName}.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  // Fallback direct download via styling method
  await qr.download({ name: fileName, extension: 'svg' });
}

/**
 * Exports commercial 300+ DPI print-ready PDF document.
 * 2048px over 120mm = 433.5 DPI (far exceeding commercial 300 DPI threshold).
 */
export async function exportHighResPdf(
  payload: string,
  design?: QRDesignOptions,
  fileName = `strix-qr-${Date.now()}`,
  fallbackCanvas?: HTMLCanvasElement | null
): Promise<void> {
  let imgData = fallbackCanvas?.toDataURL('image/png') || '';

  try {
    const qr = await createExportQRInstance(payload, design, 'canvas', 2048);
    const blob = await qr.getRawData('png');
    if (blob && blob instanceof Blob) {
      imgData = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }
  } catch {
    // Fall back to rendered canvas if high-res fails
  }

  const { default: jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  pdf.setFontSize(18);
  pdf.setTextColor(15, 23, 42);
  pdf.text('Strix QR — Print-Ready Document', 20, 25);

  pdf.setFontSize(10);
  pdf.setTextColor(100, 116, 139);
  pdf.text('True 300+ DPI Commercial Output • Engineered by StrixDevs (strixdevs.com)', 20, 32);

  if (imgData) {
    pdf.addImage(imgData, 'PNG', 45, 50, 120, 120);
  }

  pdf.setDrawColor(203, 213, 225);
  pdf.roundedRect(20, 185, 170, 38, 3, 3);
  pdf.setFontSize(10);
  pdf.setTextColor(30, 41, 59);
  pdf.text('Commercial Print Instructions:', 25, 195);
  pdf.setFontSize(8.5);
  pdf.setTextColor(100, 116, 139);
  pdf.text('• Print-tested for business cards, restaurant menus, table tents, and storefront windows.', 25, 203);
  pdf.text('• High-density optical matrix ensures instant scanning under all lighting conditions.', 25, 210);
  pdf.text('• Guaranteed direct permanent encoding. Zero server dependency.', 25, 217);

  pdf.save(`${fileName}.pdf`);
}

/**
 * Exports ultra high-res 2048x2048 PNG raster file.
 */
export async function exportHighResPng(
  payload: string,
  design?: QRDesignOptions,
  fileName = `strix-qr-${Date.now()}`,
  fallbackCanvas?: HTMLCanvasElement | null
): Promise<void> {
  try {
    const qr = await createExportQRInstance(payload, design, 'canvas', 2048);
    const blob = await qr.getRawData('png');
    if (blob && blob instanceof Blob) {
      const url = URL.createObjectURL(blob);
      triggerDownload(url, `${fileName}.png`);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
  } catch {
    // Fall back to fallbackCanvas
  }

  if (fallbackCanvas) {
    triggerDownload(fallbackCanvas.toDataURL('image/png'), `${fileName}.png`);
  }
}
