import SensorDashboard from '@/components/SensorDashboard';

export const metadata = {
  title: 'IoT Data Logger & Work Fatigue Monitoring',
  description: 'Real-time sensor data logging and fatigue monitoring system',
};

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <SensorDashboard />
      </div>
    </main>
  );
}
