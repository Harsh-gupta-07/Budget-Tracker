import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Dock from "./Dock";
import DemoBanner from "./DemoBanner";

export default function LayoutWrapper({ children }) {
  return (
    <div className="min-h-screen bg-panel">
      <Sidebar />
      <Navbar />
      <main className="pb-24 lg:ml-64 lg:pb-10">
        <DemoBanner />
        {children}
      </main>
      <Dock />
    </div>
  );
}
