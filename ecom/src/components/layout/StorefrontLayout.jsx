import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import QuickViewModal from "../product/QuickViewModal";

export default function StorefrontLayout() {
  return (
    <>
      <Navbar />
      <div style={{ paddingTop: "var(--navbar-h, 96px)" }}>
        <Outlet />
      </div>
      <Footer />

      <QuickViewModal />
    </>
  );
}
