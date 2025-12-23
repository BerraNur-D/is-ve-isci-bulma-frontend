// src/app/layouts/CompanyLayout.tsx
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function CompanyLayout() {
  return (
    <>
      <Navbar />
      <main className="bg-gray-50 min-h-[calc(100vh-128px)] px-4 py-6">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
