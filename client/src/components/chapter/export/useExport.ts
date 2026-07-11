import { useCallback } from 'react';

export interface ExportSize {
  width: number;
  height: number;
  label: string;
}

export const EXPORT_SIZES: Record<string, ExportSize> = {
  small: { width: 533, height: 480, label: 'Small (533×480)' },
  medium: { width: 800, height: 720, label: 'Medium (800×720)' },
  large: { width: 1067, height: 960, label: 'Large (1067×960)' },
  print: { width: 1600, height: 1440, label: 'Print (1600×1440)' },
};

export function useExport(svgRef: React.RefObject<SVGSVGElement | null>) {
  const exportAsPNG = useCallback(
    (size: ExportSize, filename: string) => {
      const svg = svgRef.current;
      if (!svg) return;

      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      canvas.width = size.width;
      canvas.height = size.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, size.width, size.height);
        URL.revokeObjectURL(url);

        const pngUrl = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.href = pngUrl;
        downloadLink.download = filename;
        downloadLink.click();
      };

      img.src = url;
    },
    [svgRef]
  );

  const exportAsSVG = useCallback(
    (filename: string) => {
      const svg = svgRef.current;
      if (!svg) return;

      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = filename;
      downloadLink.click();

      URL.revokeObjectURL(url);
    },
    [svgRef]
  );

  return { exportAsPNG, exportAsSVG };
}
