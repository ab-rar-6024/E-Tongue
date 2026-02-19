import { Activity, Droplets } from 'lucide-react';

interface SensorValueProps {
  label: string;
  value: number | null | undefined;
  unit: string;
  type: 'ph' | 'moisture';
  status?: 'normal' | 'warning' | 'alert';
}

export const SensorValue = ({ label, value, unit, type, status = 'normal' }: SensorValueProps) => {
  const getStatusColor = () => {
    switch (status) {
      case 'warning':
        return 'border-yellow-500 bg-yellow-500/10';
      case 'alert':
        return 'border-red-500 bg-red-500/10';
      default:
        return 'border-green-500 bg-green-500/10';
    }
  };

  const Icon = type === 'ph' ? Activity : Droplets;

  return (
    <div className={`bg-gray-800 rounded-lg p-6 border-2 ${getStatusColor()} transition-colors`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-400 text-sm font-medium">{label}</h3>
        <Icon className="w-5 h-5 text-gray-400" />
      </div>
      <div className="flex items-baseline">
        <span className="text-4xl font-bold text-white">
          {value !== null && value !== undefined ? value.toFixed(2) : '--'}
        </span>
        <span className="ml-2 text-gray-400 text-lg">{unit}</span>
      </div>
      <div className="mt-4 h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${status === 'normal' ? 'bg-green-500' : status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'} transition-all duration-300`}
          style={{
            width: value !== null && value !== undefined ? `${Math.min((value / (type === 'ph' ? 14 : 100)) * 100, 100)}%` : '0%'
          }}
        />
      </div>
    </div>
  );
};
