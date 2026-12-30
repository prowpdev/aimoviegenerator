import { Outlet } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { MobileNavigation } from '../components/layout/MobileNavigation';
import { MobileDrawer, Sidebar } from '../components/layout/Sidebar';

export function AppLayout() {
  return (
    <div className="flex min-h-screen w-full bg-canvas text-ink">
      <Sidebar />
      <MobileDrawer />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 w-full pb-20 lg:pb-12">
          <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileNavigation />
    </div>
  );
}
