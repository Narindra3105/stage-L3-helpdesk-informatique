import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import NotificationHost from '../common/NotificationHost';

export default function Layout() {
  return (
    <div className="flex h-screen bg-slate-50 print:block print:h-auto">
      <Sidebar />
      <div className="relative flex min-w-0 flex-1 flex-col bg-linear-to-b from-blue-50 via-blue-50/70 to-slate-50 print:block print:bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden print:hidden"
        >
          <div className="absolute -left-28 -top-36 h-96 w-96 rounded-full bg-blue-100/70" />
          <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-blue-200/40" />
          <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-blue-100/50" />
        </div>
        <main className="scroll-invisible relative flex-1 overflow-y-auto p-8 print:overflow-visible print:p-0">
          <Outlet />
        </main>
      </div>
      <NotificationHost />
    </div>
  );
}