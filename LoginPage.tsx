import { useState, useEffect, useCallback, useRef } from 'react';
import { SensorReading } from '../types/sensor';

interface UseWebSocketOptions {
  url: string;
  enabled?: boolean;
  fallbackToHTTP?: boolean;
  httpUrl?: string;
}

export const useWebSocket = ({ url, enabled = true, fallbackToHTTP = true, httpUrl }: UseWebSocketOptions) => {
  const [isConnected, setIsConnected] = useState(false);
  const [latestData, setLatestData] = useState<SensorReading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const httpIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [useHTTP, setUseHTTP] = useState(false);

  const fetchHTTP = useCallback(async () => {
    if (!httpUrl) return;

    try {
      const response = await fetch(httpUrl);
      if (!response.ok) throw new Error('HTTP request failed');

      const data = await response.json();
      setLatestData(data);
      setIsConnected(true);
      setError(null);
    } catch (err) {
      setIsConnected(false);
      setError(err instanceof Error ? err.message : 'HTTP fetch failed');
    }
  }, [httpUrl]);

  const connectWebSocket = useCallback(() => {
    if (!enabled || !url || useHTTP) return;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setError(null);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLatestData(data);
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      ws.onerror = (event) => {
        console.error('WebSocket error:', event);
        setError('WebSocket connection error');

        if (fallbackToHTTP && httpUrl && !useHTTP) {
          setUseHTTP(true);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);

        if (enabled && !useHTTP) {
          reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000);
        } else if (fallbackToHTTP && httpUrl) {
          setUseHTTP(true);
        }
      };
    } catch (err) {
      setError('Failed to create WebSocket connection');
      if (fallbackToHTTP && httpUrl) {
        setUseHTTP(true);
      }
    }
  }, [enabled, url, useHTTP, fallbackToHTTP, httpUrl]);

  useEffect(() => {
    if (useHTTP && httpUrl) {
      fetchHTTP();
      httpIntervalRef.current = setInterval(fetchHTTP, 1000);

      return () => {
        if (httpIntervalRef.current) {
          clearInterval(httpIntervalRef.current);
        }
      };
    } else {
      connectWebSocket();

      return () => {
        if (wsRef.current) {
          wsRef.current.close();
        }
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
        }
      };
    }
  }, [connectWebSocket, useHTTP, httpUrl, fetchHTTP]);

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  return {
    isConnected,
    latestData,
    error,
    sendMessage,
    connectionType: useHTTP ? 'HTTP' : 'WebSocket',
  };
};
