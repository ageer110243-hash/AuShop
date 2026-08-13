import React, { useEffect, useState } from "react";
import { FaDollarSign, FaBoxOpen, FaClipboardList, FaUsers } from "react-icons/fa";
import StatCard from "../components/StatCard";
import BarChart from "../components/BarChart";
import { getAnalyticsData } from "../adminStore";
import { getAllProducts } from "../../api/productService";
import { formatCurrency } from "../../utils/formatCurrency";

const EMPTY_DATA = { revenue: 0, productsSold: 0, ordersCount: 0, customersCount: 0, monthlySales: [], recentActivity: [] };

export default function Analytics() {
  const [data, setData] = useState(EMPTY_DATA);

  useEffect(() => {
    getAllProducts().then(async (products) => {
      setData(await getAnalyticsData(products.length));
    });
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">Store performance overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={FaDollarSign} label="Revenue" value={formatCurrency(data.revenue)} accent="brand" />
        <StatCard icon={FaBoxOpen} label="Products Sold" value={data.productsSold} accent="amber" />
        <StatCard icon={FaClipboardList} label="Orders" value={data.ordersCount} accent="blue" />
        <StatCard icon={FaUsers} label="Customers" value={data.customersCount} accent="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl p-6 shadow-soft">
          <h2 className="font-black text-gray-900 mb-6">Monthly Sales</h2>
          <BarChart data={data.monthlySales} />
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
