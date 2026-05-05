import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, TrendingUp, Clock, DollarSign, Package, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import api from '../../api';

const STATUS_MAP = {
  pending: { label: 'পেন্ডিং', color: 'bg-yellow-100 text-yellow-700' },
  confirmed: { label: 'কনফার্মড', color: 'bg-blue-100 text-blue-700' },
  processing: { label: 'প্রসেসিং', color: 'bg-indigo-100 text-indigo-700' },
  shipped: { label: 'শিপড', color: 'bg-purple-100 text-purple-700' },
  delivered: { label: 'ডেলিভারড', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'বাতিল', color: 'bg-red-100 text-red-700' }
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/stats')
      .then(res => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent" />
    </div>
  );

  const statCards = [
    { label: 'মোট অর্ডার', value: stats?.totalOrders || 0, icon: ShoppingBag, color: 'orange', bg: 'bg-orange-50' },
    { label: 'আজকের অর্ডার', value: stats?.todayOrders || 0, icon: TrendingUp, color: 'blue', bg: 'bg-blue-50' },
    { label: 'পেন্ডিং', value: stats?.pendingOrders || 0, icon: Clock, color: 'yellow', bg: 'bg-yellow-50' },
    { label: 'মোট আয়', value: `৳${(stats?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: 'green', bg: 'bg-green-50' }
  ];

  const colorClass = {
    orange: 'text-orange-600',
    blue: 'text-blue-600',
    yellow: 'text-yellow-600',
    green: 'text-green-600'
  };

  const chartData = stats?.last7Days?.map(d => ({
    date: d._id.slice(5),
    অর্ডার: d.count,
    আয়: d.revenue
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">ড্যাশবোর্ড</h1>
          <p className="text-gray-500 text-sm">স্বাগতম! আজকের পরিসংখ্যান দেখুন।</p>
        </div>
        <Link to="/admin/orders" className="btn-primary text-sm py-2 flex items-center gap-1">
          <Package size={14} />
          অর্ডার দেখুন
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-4">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={20} className={colorClass[color]} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-gray-500 text-sm mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card p-4">
          <h3 className="font-bold text-gray-800 mb-4">গত ৭ দিনের অর্ডার</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fontFamily: 'Hind Siliguri' }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ fontFamily: 'Hind Siliguri', fontSize: 12, borderRadius: 8 }}
                formatter={(v, n) => [v, n]}
              />
              <Bar dataKey="অর্ডার" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Status breakdown */}
      {stats?.statusCounts && Object.keys(stats.statusCounts).length > 0 && (
        <div className="card p-4">
          <h3 className="font-bold text-gray-800 mb-3">স্ট্যাটাস অনুযায়ী</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.statusCounts).map(([status, count]) => (
              <div key={status} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${STATUS_MAP[status]?.color || 'bg-gray-100 text-gray-600'}`}>
                <span>{STATUS_MAP[status]?.label || status}</span>
                <span className="font-bold">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders */}
      {stats?.recentOrders?.length > 0 && (
        <div className="card">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-800">সাম্প্রতিক অর্ডার</h3>
            <Link to="/admin/orders" className="text-orange-500 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
              সব দেখুন <ChevronRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.recentOrders.map(order => (
              <div key={order._id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{order.orderNumber}</p>
                  <p className="text-gray-500 text-xs">{order.customer?.name} • {order.customer?.phone}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900 text-sm">৳ {order.total}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_MAP[order.status]?.color}`}>
                    {STATUS_MAP[order.status]?.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
