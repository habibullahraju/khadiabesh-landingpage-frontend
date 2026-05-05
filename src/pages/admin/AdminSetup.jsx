import { UserPlus } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function AdminSetup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/setup", form);
      localStorage.setItem("cf_admin_token", res.data.token);
      toast.success("অ্যাডমিন তৈরি হয়েছে!");
      navigate("/admin");
    } catch (err) {
      toast.error(err.response?.data?.message || "সেটআপ ব্যর্থ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 flex items-center justify-center px-4 font-hind">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <UserPlus size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">প্রথম সেটআপ</h1>
          <p className="text-gray-500 text-sm mt-1">
            অ্যাডমিন অ্যাকাউন্ট তৈরি করুন
          </p>
        </div>
        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              {
                key: "username",
                label: "ইউজারনেম",
                type: "text",
                placeholder: "admin",
              },
              {
                key: "email",
                label: "ইমেইল",
                type: "email",
                placeholder: "admin@example.com",
              },
              {
                key: "password",
                label: "পাসওয়ার্ড",
                type: "password",
                placeholder: "কমপক্ষে ৬ অক্ষর",
              },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  {label}
                </label>
                <input
                  type={type}
                  required
                  className="input-field"
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [key]: e.target.value }))
                  }
                />
              </div>
            ))}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:bg-gray-300"
            >
              {loading ? "তৈরি হচ্ছে..." : "অ্যাডমিন তৈরি করুন"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
