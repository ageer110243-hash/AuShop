import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaDollarSign, FaBoxOpen, FaClipboardList, FaUsers, FaArrowRight } from "react-icons/fa";
import StatCard from "../components/StatCard";
import { getAnalyticsData } from "../adminStore";
import { getAllProducts } from "../../api/productService";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/formatCurrency";

const EMPTY_DATA = { revenue: 0, ordersCount: 0, customersCount: 0, productsCount: 0, recentActivity: [] };

export default function Dashboard() {
  const [data, setData] = useState(EMPTY_DATA);
  const { user } = useAuth();

  useEffect(() => {
    getAllProducts().then(async (products) => {
      setData(await getAnalyticsData(products.length));
    });
  }, []);

  const quickLinks = [
    { to: "/admin/products", label: "Manage Products", desc: "Add, edit, or remove catalog items" },
    { to: "/admin/orders", label: "View Orders", desc: "Track and review customer orders" },
    { to: "/admin/customers", label: "View Customers", desc: "Browse your customer base" },
    { to: "/admin/analytics", label: "Analytics", desc: "See revenue and sales trends" },
  ];

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-black text-gray-900">Welcome back, {user?.name?.split(" ")[0] || "Admin"} 👋</h1>
        <p className="text-sm text-gray-500 mt-1">Here's what's happening with your store today.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FaDollarSign} label="Total Revenue" value={formatCurrency(data.revenue)} accent="brand" />
        <StatCard icon={FaClipboardList} label="Total Orders" value={data.ordersCount} accent="amber" />
        <StatCard icon={FaUsers} label="Customers" value={data.customersCount} accent="blue" />
        <StatCard icon={FaBoxOpen} label="Products" value={data.productsCount} accent="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl p-6 shadow-soft">
          <h2 className="font-black text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quickLinks.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="group flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-brand-200 hover:bg-brand-50/40 transition-all duration-200"
              >
                <div>
                  <p className="text-sm font-bold text-gray-900">{q.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{q.desc}</p>
                </div>
                <FaArrowRight className="text-gray-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all duration-200 shrink-0 ml-2" />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-soft">
          <h2 className="font-black text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {data.recentActivity.length === 0 && (
              <p className="text-xs text-gray-400">No orders yet.</p>
            )}
            {data.recentActivity.map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-700 font-semibold leading-snug">{a.text}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{a.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
