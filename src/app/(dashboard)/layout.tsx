import { Sidebar } from "@/components/Sidebar";
import { StoreHydrator } from "@/components/StoreHydrator";
import { TopHeader } from "@/components/TopHeader";
import { store } from "@/lib/store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialData = {
    appointments: store.getAppointments(),
    clinicians: store.getClinicians(),
    settings: store.getSettings(),
    smsLogs: store.getSmsLogs(),
    trends: store.getTrends(),
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <StoreHydrator initialData={initialData} />
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 min-h-0 bg-[#f7f9fd]">
        <TopHeader />
        <main className="flex-1 min-h-0 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
