import { useState, useEffect } from 'react';
import { Database, CheckCircle, AlertCircle, Clock, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { HerbDataset } from '../types/sensor';

// Define the Supabase table row type
type HerbDatasetRow = {
  id: string;
  herb_name: string;
  batch_id: string | null;
  session_id: string;
  fingerprint_data: string;
  taste_profile: string;
  quality_score: number | null;
  authentication_status: 'authenticated' | 'pending' | 'suspected' | 'adulterated';
  uploaded_at: string;
};

export const DatasetManager = () => {
  const [datasets, setDatasets] = useState<HerbDataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    authenticated: 0,
    pending: 0,
    suspected: 0,
  });
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchDatasets();

    const channel = supabase
      .channel('dataset-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'herb_datasets' },
        () => {
          fetchDatasets();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleForceSync = async () => {
    setSyncing(true);
    await fetchDatasets();
    setTimeout(() => setSyncing(false), 1000);
  };

  const fetchDatasets = async () => {
    try {
      const { data, error } = await supabase
        .from('herb_datasets')
        .select('*')
        .order('uploaded_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      if (data) {
        const mapped: HerbDataset[] = data.map((d: HerbDatasetRow) => ({
          id: d.id,
          herbName: d.herb_name,
          batchId: d.batch_id ?? undefined,
          sessionId: d.session_id,
          fingerprintData: d.fingerprint_data,
          tasteProfile: (() => {
            try {
              return JSON.parse(d.taste_profile);
            } catch {
              return {};
            }
          })(),
          qualityScore: d.quality_score ?? undefined,
          authenticationStatus: d.authentication_status,
          uploadedAt: new Date(d.uploaded_at).getTime(),
        }));

        setDatasets(mapped);

        setStats({
          total: mapped.length,
          authenticated: mapped.filter(d => d.authenticationStatus === 'authenticated').length,
          pending: mapped.filter(d => d.authenticationStatus === 'pending').length,
          suspected: mapped.filter(
            d =>
              d.authenticationStatus === 'suspected' || d.authenticationStatus === 'adulterated'
          ).length,
        });
      }
    } catch (err) {
      console.error('Error fetching datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: HerbDataset['authenticationStatus']) => {
    switch (status) {
      case 'authenticated':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'suspected':
      case 'adulterated':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: HerbDataset['authenticationStatus']) => {
    switch (status) {
      case 'authenticated':
        return 'bg-green-500/20 text-green-400';
      case 'suspected':
      case 'adulterated':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-yellow-500/20 text-yellow-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-400 text-sm font-medium">Total Datasets</h3>
            <Database className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-green-500/30">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-400 text-sm font-medium">Authenticated</h3>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-green-400">{stats.authenticated}</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-yellow-500/30">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-400 text-sm font-medium">Pending</h3>
            <Clock className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-3xl font-bold text-yellow-400">{stats.pending}</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-red-500/30">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-400 text-sm font-medium">Suspected</h3>
            <AlertCircle className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-red-400">{stats.suspected}</p>
        </div>
      </div>

      {/* Datasets table */}
      <div className="bg-gray-800 rounded-lg border border-gray-700">
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Recent Datasets</h2>
          <button
            onClick={handleForceSync}
            disabled={syncing}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            Force Sync
          </button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-gray-400">Loading datasets...</div>
          ) : datasets.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No datasets uploaded yet</p>
              <p className="text-sm mt-2">Datasets will appear here when uploaded from ESP32</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-900/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Herb Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Batch ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Quality Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Uploaded
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {datasets.map(dataset => (
                  <tr key={dataset.id} className="hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">{dataset.herbName}</div>
                      <div className="text-xs text-gray-400">{dataset.sessionId}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-300">{dataset.batchId || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-white">
                        {dataset.qualityScore?.toFixed(2) ?? 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          dataset.authenticationStatus
                        )}`}
                      >
                        {getStatusIcon(dataset.authenticationStatus)}
                        <span className="capitalize">{dataset.authenticationStatus}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-400">
                        {new Date(dataset.uploadedAt).toLocaleString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
