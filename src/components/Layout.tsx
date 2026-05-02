import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import HealthuChat from './HealthuChat';

export default function Layout() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
      <Navbar />
      <main className="max-w-md mx-auto px-4 py-8 sm:max-w-7xl sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <HealthuChat />
    </div>
  );
}
