import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Package,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api";

const STATUS_OPTIONS = [
  { value: "all", label: "সকল", color: "bg-gray-100 text-gray-700" },
  {
    value: "pending",
    label: "পেন্ডিং",
    color: "bg-yellow-100 text-yellow-700",
  },
  { value: "confirmed", label: "কনফার্মড", color: "bg-blue-100 text-blue-700" },
  {
    value: "processing",
    label: "প্রসেসিং",
    color: "bg-indigo-100 text-indigo-700",
  },
  { value: "shipped", label: "শিপড", color: "bg-purple-100 text-purple-700" },
  {
    value: "delivered",
    label: "ডেলিভারড",
    color: "bg-green-100 text-green-700",
  },
  { value: "cancelled", label: "বাতিল", color: "bg-red-100 text-red-700" },
];

const STATUS_MAP = Object.fromEntries(
  STATUS_OPTIONS.slice(1).map((s) => [s.value, s]),
);

const getStatusStyle = (status) => {
  return STATUS_MAP[status]?.color || "bg-gray-100 text-gray-600";
};

const getStatusLabel = (status) => {
  return STATUS_MAP[status]?.label || status || "অজানা";
};

function OrderDetailModal({ order, onClose, onStatusChange }) {
  const [status, setStatus] = useState(order?.status || "pending");
  const [saving, setSaving] = useState(false);

  if (!order) return null;

  const saveStatus = async () => {
    if (status === order.status) return;
    setSaving(true);
    try {
      await api.patch(`/orders/${order._id}/status`, { status });
      onStatusChange(order._id, status);
      toast.success("স্ট্যাটাস আপডেট হয়েছে");
    } catch {
      toast.error("আপডেট ব্যর্থ হয়েছে");
      setStatus(order.status);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="font-bold text-gray-900">অর্ডার বিস্তারিত</h2>
            <p className="text-orange-600 text-sm font-mono font-medium">
              {order.orderNumber || "N/A"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Customer */}
          <div className="bg-orange-50 rounded-xl p-4">
            <h3 className="font-semibold text-gray-700 text-sm mb-2">
              গ্রাহকের তথ্য
            </h3>
            <div className="space-y-1 text-sm">
              <p>
                <span className="text-gray-500">নাম:</span>{" "}
                <span className="font-medium">
                  {order.customer?.name || "-"}
                </span>
              </p>
              <p>
                <span className="text-gray-500">ফোন:</span>{" "}
                <a
                  href={`tel:${order.customer?.phone}`}
                  className="font-medium text-orange-600"
                >
                  {order.customer?.phone || "-"}
                </a>
              </p>
              <p>
                <span className="text-gray-500">ঠিকানা:</span>{" "}
                <span className="font-medium">
                  {order.customer?.address || "-"}
                </span>
              </p>
              <p>
                <span className="text-gray-500">সাইজ:</span>{" "}
                <span className="font-bold text-lg">
                  {order.customer?.size || "-"}
                </span>
              </p>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="font-semibold text-gray-700 text-sm mb-2">
              পণ্যের তালিকা
            </h3>
            <div className="space-y-2">
              {(order.items || []).map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                >
                  <div>
                    <p className="font-medium text-sm text-gray-800">
                      {item.name || "-"}
                    </p>
                    <p className="text-xs text-gray-500">
                      পরিমাণ: {item.quantity}
                    </p>
                  </div>
                  <p className="font-bold text-gray-900">
                    ৳ {(item.price || 0) * (item.quantity || 1)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>সাবটোটাল</span>
              <span>৳ {order.subtotal || 0}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>
                ডেলিভারি (
                {order.shippingZone === "inside_dhaka"
                  ? "ঢাকা ভিতর"
                  : "ঢাকা বাহির"}
                )
              </span>
              <span>৳ {order.shippingCost || 0}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-gray-900 border-t pt-2">
              <span>মোট</span>
              <span className="text-orange-600">৳ {order.total || 0}</span>
            </div>
          </div>

          {/* Current Status Badge */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">বর্তমান স্ট্যাটাস:</span>
            <span
              className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusStyle(order.status)}`}
            >
              {getStatusLabel(order.status)}
            </span>
          </div>

          {/* Status Change */}
          <div>
            <h3 className="font-semibold text-gray-700 text-sm mb-2">
              স্ট্যাটাস পরিবর্তন করুন
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.slice(1).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all border-2 ${
                    status === opt.value
                      ? "border-orange-400 " + opt.color
                      : "border-transparent " + opt.color
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {status !== order.status && (
              <button
                onClick={saveStatus}
                disabled={saving}
                className="w-full mt-3 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white font-semibold py-2 rounded-xl text-sm transition-colors"
              >
                {saving ? "সেভ হচ্ছে..." : "স্ট্যাটাস সেভ করুন"}
              </button>
            )}
          </div>

          <p className="text-xs text-gray-400 text-center">
            {order.createdAt
              ? new Date(order.createdAt).toLocaleString("bn-BD")
              : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/orders", {
          params: {
            page,
            limit: 15,
            status: statusFilter !== "all" ? statusFilter : undefined,
            search: search.trim() || undefined,
          },
        });
        // Safe fallback — always set array even if API returns unexpected shape
        setOrders(Array.isArray(res.data?.data) ? res.data.data : []);
        setPagination(res.data?.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        setError("অর্ডার লোড করতে সমস্যা হয়েছে");
        setOrders([]);
        toast.error("অর্ডার লোড ব্যর্থ");
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, search],
  );

  useEffect(() => {
    const timer = setTimeout(() => fetchOrders(1), 300);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const handleDelete = async (orderId) => {
    if (!window.confirm("এই অর্ডার ডিলিট করতে চান?")) return;
    try {
      await api.delete(`/orders/${orderId}`);
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
      toast.success("অর্ডার ডিলিট হয়েছে");
    } catch {
      toast.error("ডিলিট ব্যর্থ হয়েছে");
    }
  };

  const handleStatusChange = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o)),
    );
    setSelectedOrder((prev) =>
      prev?._id === orderId ? { ...prev, status: newStatus } : prev,
    );
  };

  const EmptyState = () => (
    <div className="text-center py-16 text-gray-500">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <Package size={28} className="text-gray-300" />
      </div>
      <p className="font-medium text-gray-600">কোনো অর্ডার পাওয়া যায়নি</p>
      <p className="text-sm text-gray-400 mt-1">
        {statusFilter !== "all"
          ? `"${getStatusLabel(statusFilter)}" স্ট্যাটাসে কোনো অর্ডার নেই`
          : "এখনো কোনো অর্ডার আসেনি"}
      </p>
      {statusFilter !== "all" && (
        <button
          onClick={() => setStatusFilter("all")}
          className="mt-3 text-orange-500 text-sm font-medium hover:underline"
        >
          সব অর্ডার দেখুন
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">অর্ডারসমূহ</h1>
          <p className="text-gray-500 text-sm">মোট {pagination.total} অর্ডার</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            className="input-field pl-9"
            placeholder="অর্ডার নম্বর, নাম বা ফোন দিয়ে খুঁজুন..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border-2 ${
                statusFilter === opt.value
                  ? "border-orange-400 bg-orange-50 text-orange-700"
                  : "border-transparent " + opt.color
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 gap-2">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-500 border-t-transparent" />
            <p className="text-sm text-gray-400">লোড হচ্ছে...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500 font-medium">{error}</p>
            <button
              onClick={() => fetchOrders(1)}
              className="mt-3 text-orange-500 text-sm font-medium hover:underline"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : orders.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-50">
              {orders.map((order) => (
                <div key={order._id} className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-bold text-gray-900 text-sm">
                        {order.orderNumber}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {order.customer?.name}
                      </p>
                      <p className="text-gray-500 text-xs">
                        {order.customer?.phone}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-orange-600">
                        ৳ {order.total}
                      </p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusStyle(order.status)}`}
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-orange-50 text-orange-600 text-sm font-medium hover:bg-orange-100 transition-colors"
                    >
                      <Eye size={14} /> দেখুন
                    </button>
                    <button
                      onClick={() => handleDelete(order._id)}
                      className="flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-red-50 text-red-500 text-sm hover:bg-red-100 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {[
                      "অর্ডার নং",
                      "গ্রাহক",
                      "পণ্য",
                      "মোট",
                      "ডেলিভারি",
                      "স্ট্যাটাস",
                      "তারিখ",
                      "",
                    ].map((h, i) => (
                      <th
                        key={i}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-sm font-bold text-orange-600">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-sm text-gray-900">
                          {order.customer?.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.customer?.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {(order.items || [])
                          .map((i) => i.color || i.name || "N/A")
                          .join(", ")}
                        <span className="text-xs text-gray-400 ml-1">
                          (সাইজ {order.customer?.size})
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-gray-900">
                        ৳ {order.total}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {order.shippingZone === "inside_dhaka"
                          ? "ঢাকা ভিতর"
                          : "ঢাকা বাহির"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusStyle(order.status)}`}
                        >
                          {getStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              "bn-BD",
                            )
                          : "-"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-2 rounded-lg hover:bg-orange-50 text-orange-500 transition-colors"
                            title="বিস্তারিত"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(order._id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-400 transition-colors"
                            title="ডিলিট"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  {pagination.total} টি অর্ডার
                </p>
                <div className="flex gap-2">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => fetchOrders(pagination.page - 1)}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="px-3 py-1.5 text-sm font-medium text-gray-700">
                    {pagination.page} / {pagination.pages}
                  </span>
                  <button
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => fetchOrders(pagination.page + 1)}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
