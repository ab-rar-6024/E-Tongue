import { Brain, CheckCircle, AlertTriangle, XCircle, TrendingUp } from 'lucide-react';

interface MLClassificationPanelProps {
  herbType?: string;
  qualityScore?: number;
  confidence?: number;
  status?: 'authentic' | 'uncertain' | 'adulterated';
  tasteProfile?: {
    sweet?: number;
    sour?: number;
    bitter?: number;
    pungent?: number;
    astringent?: number;
    salty?: number;
  };
}

export const MLClassificationPanel = ({
  herbType,
  qualityScore,
  confidence,
  status = 'uncertain',
  tasteProfile,
}: MLClassificationPanelProps) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'authentic':
        return {
          icon: CheckCircle,
          color: 'text-green-400',
          bgColor: 'bg-green-500/20',
          borderColor: 'border-green-500',
          label: 'Authentic',
          description: 'Sample matches reference fingerprint',
        };
      case 'adulterated':
        return {
          icon: XCircle,
          color: 'text-red-400',
          bgColor: 'bg-red-500/20',
          borderColor: 'border-red-500',
          label: 'Adulterated',
          description: 'Sample shows signs of contamination',
        };
      default:
        return {
          icon: AlertTriangle,
          color: 'text-yellow-400',
          bgColor: 'bg-yellow-500/20',
          borderColor: 'border-yellow-500',
          label: 'Uncertain',
          description: 'Further analysis recommended',
        };
    }
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;

  const tasteNames = {
    sweet: 'Sweet (Madhura)',
    sour: 'Sour (Amla)',
    bitter: 'Bitter (Tikta)',
    pungent: 'Pungent (Katu)',
    astringent: 'Astringent (Kashaya)',
    salty: 'Salty (Lavana)',
  };

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
      <div className="bg-gradient-to-r from-gray-800 to-gray-700 p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center">
            <Brain className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">AI/ML Classification</h2>
            <p className="text-gray-400 text-sm">Machine learning analysis results</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className={`${config.bgColor} border-2 ${config.borderColor} rounded-lg p-6`}>
          <div className="flex items-start gap-4">
            <StatusIcon className={`w-8 h-8 ${config.color} flex-shrink-0`} />
            <div className="flex-1">
              <h3 className={`text-2xl font-bold ${config.color} mb-1`}>
                {config.label}
              </h3>
              <p className="text-gray-300 text-sm">{config.description}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <p className="text-gray-400 text-sm">Predicted Herb</p>
            </div>
            <p className="text-white text-lg font-semibold">
              {herbType || 'Analyzing...'}
            </p>
          </div>

          <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Quality Score</p>
            <div className="flex items-baseline gap-2">
              <p className="text-white text-3xl font-bold">
                {qualityScore !== undefined ? qualityScore.toFixed(1) : '--'}
              </p>
              <span className="text-gray-500 text-sm">/ 100</span>
            </div>
            <div className="mt-2 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  (qualityScore || 0) >= 75
                    ? 'bg-green-500'
                    : (qualityScore || 0) >= 50
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                } transition-all duration-500`}
                style={{ width: `${qualityScore || 0}%` }}
              />
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Confidence</p>
            <div className="flex items-baseline gap-2">
              <p className="text-white text-3xl font-bold">
                {confidence !== undefined ? confidence.toFixed(1) : '--'}
              </p>
              <span className="text-gray-500 text-sm">%</span>
            </div>
            <div className="mt-2 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${confidence || 0}%` }}
              />
            </div>
          </div>
        </div>

        {tasteProfile && (
          <div>
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              Rasa Profile (Taste Characteristics)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(tasteProfile).map(([key, value]) => {
                const tasteName = tasteNames[key as keyof typeof tasteNames];
                return (
                  <div
                    key={key}
                    className="bg-gray-900/50 rounded-lg p-3 border border-gray-700"
                  >
                    <p className="text-gray-400 text-xs mb-1">{tasteName}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-green-500 transition-all duration-500"
                          style={{ width: `${value || 0}%` }}
                        />
                      </div>
                      <span className="text-white text-sm font-medium min-w-[3rem] text-right">
                        {value?.toFixed(0) || 0}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-gray-700">
          <p className="text-gray-500 text-xs text-center">
            Analysis powered by machine learning models trained on authenticated herb samples
          </p>
        </div>
      </div>
    </div>
  );
};
