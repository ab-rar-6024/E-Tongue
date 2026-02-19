import { useState, useEffect, useCallback } from 'react';
import { SensorReading, ESP32Connection } from '../types/sensor';

export const useESP32Connection = (esp32Url?: string) => {
  const [connection, setConnection] = useState<ESP32Connection>({
    connected: false,
    lastUpdate: Date.now(),
  });
  const [latestReading, setLatestReading] = useState<SensorReading | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!esp32Url) return;

    try {
      const response = await fetch(`${esp32Url}/data`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch data from ESP32');
      }

      const data: SensorReading = await response.json();
      setLatestReading(data);
      setConnection({
        connected: true,
        lastUpdate: Date.now(),
        deviceId: data.sessionId,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setConnection(prev => ({ ...prev, connected: false }));
    }
  }, [esp32Url]);

  useEffect(() => {
    if (!esp32Url) return;

    const interval = setInterval(fetchData, 1000);
    fetchData();

    return () => clearInterval(interval);
  }, [esp32Url, fetchData]);

  const sendCommand = useCallback(async (command: string, data?: any) => {
    if (!esp32Url) {
      setError('ESP32 URL not configured');
      return null;
    }

    try {
      const response = await fetch(`${esp32Url}/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command, data }),
      });

      if (!response.ok) {
        throw new Error('Failed to send command to ESP32');
      }

      return await response.json();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Command failed');
      return null;
    }
  }, [esp32Url]);

  return {
    connection,
    latestReading,
    error,
    sendCommand,
    refresh: fetchData,
  };
};
