import Sidebar from "@/components/layout/Sidebar";

export default function PrivateLayout({ children }) {
  return (
    <div className="flex h-screen flex-col overflow-hidden md:flex-row">
      <Sidebar />
      <main className="min-h-0 flex-1 overflow-auto bg-white">{children}</main>
    </div>
  );
}
