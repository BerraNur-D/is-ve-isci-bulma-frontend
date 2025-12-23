// PublicLayout.tsx
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function PublicLayout() {
  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-64px)] bg-gray-50">
        <div className="px-4 py-6">
          <Outlet />
        </div>
      </main>
      <Footer />
    </>
  );
}
