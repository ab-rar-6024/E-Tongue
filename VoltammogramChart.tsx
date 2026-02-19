import { useEffect, useRef } from 'react';
import { SpectralData } from '../types/sensor';

interface SpectralChartProps {
  data: SpectralData | null;
  width?: number;
  height?: number;
}

export const SpectralChart = ({ data, width = 600, height = 400 }: SpectralChartProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data || !data.wavelengths || !data.intensities) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const padding = 50;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    if (data.wavelengths.length === 0 || data.intensities.length === 0) return;

    const minWavelength = Math.min(...data.wavelengths);
    const maxWavelength = Math.max(...data.wavelengths);
    const minIntensity = Math.min(...data.intensities);
    const maxIntensity = Math.max(...data.intensities);

    const scaleX = (w: number) => padding + ((w - minWavelength) / (maxWavelength - minWavelength)) * chartWidth;
    const scaleY = (i: number) => height - padding - ((i - minIntensity) / (maxIntensity - minIntensity)) * chartHeight;

    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const y = padding + (i * chartHeight) / 10;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();

      const x = padding + (i * chartWidth) / 10;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    const visibleRange = data.wavelengths.filter(w => w >= 380 && w <= 750);
    if (visibleRange.length > 0) {
      for (let i = 0; i < data.wavelengths.length; i++) {
        const w = data.wavelengths[i];
        if (w >= 380 && w <= 750) {
          const color = wavelengthToColor(w);
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.3;
          ctx.lineWidth = 2;
          const x = scaleX(w);
          ctx.beginPath();
          ctx.moveTo(x, height - padding);
          ctx.lineTo(x, padding);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < Math.min(data.wavelengths.length, data.intensities.length); i++) {
      const x = scaleX(data.wavelengths[i]);
      const y = scaleY(data.intensities[i]);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    ctx.fillStyle = '#9ca3af';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Wavelength (nm)', width / 2, height - 10);

    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Intensity (a.u.)', 0, 0);
    ctx.restore();

    ctx.fillStyle = '#e5e7eb';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const val = minIntensity + (i * (maxIntensity - minIntensity)) / 5;
      const y = height - padding - (i * chartHeight) / 5;
      ctx.fillText(val.toFixed(1), padding - 10, y + 4);
    }

    ctx.textAlign = 'center';
    for (let i = 0; i <= 5; i++) {
      const val = minWavelength + (i * (maxWavelength - minWavelength)) / 5;
      const x = padding + (i * chartWidth) / 5;
      ctx.fillText(val.toFixed(0), x, height - padding + 20);
    }

  }, [data, width, height]);

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-white mb-2">Spectral Analysis</h3>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="rounded"
      />
      {data && (
        <div className="text-gray-400 text-sm mt-2 space-y-1">
          <p>Wavelengths: {data.wavelengths?.length || 0} points</p>
          {data.nirData && <p>NIR data included</p>}
        </div>
      )}
    </div>
  );
};

function wavelengthToColor(wavelength: number): string {
  let r = 0, g = 0, b = 0;

  if (wavelength >= 380 && wavelength < 440) {
    r = -(wavelength - 440) / (440 - 380);
    g = 0;
    b = 1;
  } else if (wavelength >= 440 && wavelength < 490) {
    r = 0;
    g = (wavelength - 440) / (490 - 440);
    b = 1;
  } else if (wavelength >= 490 && wavelength < 510) {
    r = 0;
    g = 1;
    b = -(wavelength - 510) / (510 - 490);
  } else if (wavelength >= 510 && wavelength < 580) {
    r = (wavelength - 510) / (580 - 510);
    g = 1;
    b = 0;
  } else if (wavelength >= 580 && wavelength < 645) {
    r = 1;
    g = -(wavelength - 645) / (645 - 580);
    b = 0;
  } else if (wavelength >= 645 && wavelength <= 750) {
    r = 1;
    g = 0;
    b = 0;
  }

  r = Math.round(r * 255);
  g = Math.round(g * 255);
  b = Math.round(b * 255);

  return `rgb(${r}, ${g}, ${b})`;
}
