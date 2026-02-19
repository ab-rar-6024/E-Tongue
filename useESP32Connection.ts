import { useEffect, useRef } from 'react';
import { VoltammogramData } from '../types/sensor';

interface VoltammogramChartProps {
  data: VoltammogramData | null;
  width?: number;
  height?: number;
}

export const VoltammogramChart = ({ data, width = 600, height = 400 }: VoltammogramChartProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data || !data.voltage || !data.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const padding = 50;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    if (data.voltage.length === 0 || data.current.length === 0) return;

    const minVoltage = Math.min(...data.voltage);
    const maxVoltage = Math.max(...data.voltage);
    const minCurrent = Math.min(...data.current);
    const maxCurrent = Math.max(...data.current);

    const scaleX = (v: number) => padding + ((v - minVoltage) / (maxVoltage - minVoltage)) * chartWidth;
    const scaleY = (i: number) => height - padding - ((i - minCurrent) / (maxCurrent - minCurrent)) * chartHeight;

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

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < Math.min(data.voltage.length, data.current.length); i++) {
      const x = scaleX(data.voltage[i]);
      const y = scaleY(data.current[i]);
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
    ctx.fillText('Voltage (V)', width / 2, height - 10);

    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Current (A)', 0, 0);
    ctx.restore();

    ctx.fillStyle = '#e5e7eb';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const val = minCurrent + (i * (maxCurrent - minCurrent)) / 5;
      const y = height - padding - (i * chartHeight) / 5;
      ctx.fillText(val.toExponential(2), padding - 10, y + 4);
    }

    ctx.textAlign = 'center';
    for (let i = 0; i <= 5; i++) {
      const val = minVoltage + (i * (maxVoltage - minVoltage)) / 5;
      const x = padding + (i * chartWidth) / 5;
      ctx.fillText(val.toFixed(2), x, height - padding + 20);
    }

  }, [data, width, height]);

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-white mb-2">Cyclic Voltammogram</h3>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="rounded"
      />
      {data && (
        <p className="text-gray-400 text-sm mt-2">
          Data points: {Math.min(data.voltage?.length || 0, data.current?.length || 0)}
        </p>
      )}
    </div>
  );
};
