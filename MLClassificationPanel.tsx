import { useState, useEffect } from 'react';
import { VoltammogramChart } from './VoltammogramChart';
import { SpectralChart } from './SpectralChart';
import { SensorValue } from './SensorValue';
import { Play, Square, Cloud, CloudOff, Wifi, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface VoltammogramData {
  voltage: number[];
  current: number[];
}

interface SpectralData {
  wavelengths: number[];
  intensities: number[];
}

interface Reading {
  voltammogram: VoltammogramData;
  spectral: SpectralData;
  ph: number;
  moisture: number;
  timestamp: string;
  sessionId: string | number;
}

interface ThingSpeakConfig {
  channelId: string;
  readKey?: string;
}

interface DashboardProps {
  cloudProvider: 'supabase' | 'thingspeak';
  thingspeak?: ThingSpeakConfig;
}

export const Dashboard = ({ cloudProvider, thingspeak }: DashboardProps) => {
  const [latestReading, setLatestReading] = useState<Reading | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'connected' | 'syncing' | 'disconnected'>('disconnected');
  const [totalReadings, setTotalReadings] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCloudData = async () => {
      try {
        let reading: Reading | null = null;

        if (cloudProvider === 'thingspeak' && thingspeak) {
          setCloudSyncStatus('syncing');
          const apiKey = thingspeak.readKey || import.meta.env.VITE_THINGSPEAK_READ_KEY || '';
          const res = await fetch(
            `https://api.thingspeak.com/channels/${thingspeak.channelId}/feeds.json?results=1${apiKey ? `&api_key=${apiKey}` : ''}`
          );
          const json = await res.json();

          if (json.feeds?.length > 0) {
            const feed = json.feeds[0];

            // Parse data
            const ph = feed.field1 ? parseFloat(feed.field1) : 0;
            const moisture = feed.field2 ? parseFloat(feed.field2) : 0;

            const spectralArray = feed.field3 ? feed.field3.split(',').map(Number) : [];
            const voltArray = feed.field4 ? feed.field4.split(',').map(Number) : [];

            // Split pairs
            const wavelengths: number[] = [];
            const intensities: number[] = [];
            for (let i = 0; i < spectralArray.length; i++) {
              if (i % 2 === 0) wavelengths.push(spectralArray[i]);
              else intensities.push(spectralArray[i]);
            }

            const voltage: number[] = [];
            const current: number[] = [];
            for (let i = 0; i < voltArray.length; i++) {
              if (i % 2 === 0) voltage.push(voltArray[i]);
              else current.push(voltArray[i]);
            }

            reading = {
              voltammogram: { voltage, current },
              spectral: { wavelengths, intensities },
              ph,
              moisture,
              timestamp: feed.created_at,
              sessionId: feed.entry_id,
            };
          }
        }

        if (cloudProvider === 'supabase') {
          const { data, error } = await supabase
            .from('sensor_readings')
            .select('*')
            .order('timestamp', { ascending: false })
            .limit(1)
            .single();
          if (error) throw error;
          if (data) {
            reading = {
              voltammogram: { voltage: data.voltammogram_data || [], current: data.current_data || [] },
              spectral: { wavelengths: data.spectral_wavelengths || [], intensities: data.spectral_intensities || [] },
              ph: data.ph_value || 0,
              moisture: data.moisture_value || 0,
              timestamp: data.timestamp,
              sessionId: data.session_id,
            };
          }
        }

        if (reading) {
          setLatestReading(reading);
          setIsConnected(true);
          setCloudSyncStatus('connected');
          setError(null);
          if (isRecording) setTotalReadings(prev => prev + 1);
        } else {
          setIsConnected(false);
          setCloudSyncStatus('disconnected');
        }
      } catch (err) {
        console.error('Cloud fetch error:', err);
        setError('Failed to fetch cloud data');
        setIsConnected(false);
        setCloudSyncStatus('disconnected');
      }
    };

    fetchCloudData();
    const interval = setInterval(fetchCloudData, 2000);
    return () => clearInterval(interval);
  }, [cloudProvider, thingspeak, isRecording]);

  const startRecording = () => {
    setIsRecording(true);
    setTotalReadings(0);
  };

  const stopRecording = () => setIsRecording(false);

  const getPHStatus = (ph?: number) => {
    if (ph == null) return 'normal';
    if (ph < 4 || ph > 10) return 'alert';
    if (ph < 5 || ph > 9) return 'warning';
    return 'normal';
  };

  const getMoistureStatus = (moisture?: number) => {
    if (moisture == null) return 'normal';
    if (moisture > 80) return 'alert';
    if (moisture > 60) return 'warning';
    return 'normal';
  };

  return (
    <div className="space-y-6 p-4">
      {/* Connection Status */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${isConnected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          <Wifi className="w-4 h-4" />
          <span className="text-xs font-medium">{isConnected ? 'Connected' : 'Disconnected'}</span>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
            cloudSyncStatus === 'connected'
              ? 'bg-emerald-500/20 text-emerald-400'
              : cloudSyncStatus === 'syncing'
              ? 'bg-yellow-500/20 text-yellow-400'
              : 'bg-red-500/20 text-red-400'
          }`}
        >
          {cloudSyncStatus === 'disconnected' ? (
            <CloudOff className="w-4 h-4" />
          ) : cloudSyncStatus === 'syncing' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Cloud className="w-4 h-4" />
          )}
          <span className="text-xs font-medium">
            Cloud {cloudSyncStatus === 'syncing' ? 'Syncing...' : cloudSyncStatus === 'connected' ? 'Connected' : 'Offline'}
          </span>
        </div>
      </div>

      {error && <div className="bg-red-500/20 text-red-400 p-2 rounded">{error}</div>}

      {/* Controls */}
      <div className="flex items-center gap-4">
        {!isRecording ? (
          <button onClick={startRecording} className="px-6 py-3 bg-green-600 text-white rounded-lg flex items-center gap-2">
            <Play className="w-4 h-4" /> Start Recording
          </button>
        ) : (
          <button onClick={stopRecording} className="px-6 py-3 bg-red-600 text-white rounded-lg flex items-center gap-2">
            <Square className="w-4 h-4" /> Stop Recording
          </button>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="space-y-6">
          <VoltammogramChart data={latestReading?.voltammogram || null} />
          <SpectralChart data={latestReading?.spectral || null} />
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SensorValue label="pH Value" value={latestReading?.ph} unit="pH" type="ph" status={getPHStatus(latestReading?.ph)} />
            <SensorValue label="Moisture" value={latestReading?.moisture} unit="%" type="moisture" status={getMoistureStatus(latestReading?.moisture)} />
          </div>
        </div>
      </div>

      {isRecording && <p className="text-gray-400 text-sm mt-2">Total readings recorded: {totalReadings}</p>}
    </div>
  );
};
