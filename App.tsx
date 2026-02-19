import { Dashboard } from './components/Dashboard';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Dashboard
        cloudProvider="thingspeak"
        thingspeak={{
          channelId: '3097751',
          readKey: 'PMR2HUOUPPJR5GMU'
        }}
      />
    </div>
  );
}
