import { Wifi, WifiOff } from 'lucide-react';
import { ESP32Connection } from '../types/sensor';

interface ConnectionStatusProps {
  connection: ESP32Connection;
}

export const ConnectionStatus = ({ connection }: ConnectionStatusProps) => {
  const timeSinceUpdate = Date.now() - connection.lastUpdate;
  const isStale = timeSinceUpdate > 5000;

  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
      connection.connected && !isStale ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
    }`}>
      {connection.connected && !isStale ? (
        <>
          <Wifi className="w-4 h-4" />
          <span className="text-sm font-medium">ESP32 Connected</span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4" />
          <span className="text-sm font-medium">ESP32 Disconnected</span>
        </>
      )}
      {connection.deviceId && (
        <span className="text-xs opacity-75">({connection.deviceId})</span>
      )}
    </div>
  );
};
