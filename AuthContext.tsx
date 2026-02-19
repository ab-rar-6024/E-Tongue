import { useThingSpeak } from "../hooks/useThingSpeak";

interface ThingSpeakChartProps {
  channelId: string;
  apiKey: string;
}

export default function ThingSpeakChart({ channelId, apiKey }: ThingSpeakChartProps) {
  const { data, loading } = useThingSpeak(channelId, apiKey);

  if (loading) return <p className="text-white">Loading...</p>;

  return (
    <div className="p-4 bg-gray-800 rounded-xl text-white">
      <h2 className="text-lg font-bold mb-2">ThingSpeak Data</h2>
      <ul>
        {data.map((d) => (
          <li key={d.entry_id}>
            {d.created_at} → Field1: {d.field1} | Field2: {d.field2}
          </li>
        ))}
      </ul>
    </div>
  );
}
