import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, Package, Phone, ArrowLeft } from 'lucide-react';

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;

  return (
    <div className="min-h-screen bg-amber-50 font-hind flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="card p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <CheckCircle size={40} className="text-green-500" />
          </div>

          <h1 className="text-2xl font-bold text-gray-800 mb-2">অর্ডার সফল হয়েছে!</h1>
          <p className="text-gray-600 mb-6">আপনার অর্ডার সফলভাবে গ্রহণ করা হয়েছে।</p>

          {order && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6 text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 text-sm">অর্ডার নম্বর</span>
                <span className="font-bold text-orange-600">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 text-sm">মোট মূল্য</span>
                <span className="font-bold text-gray-800">৳ {order.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 text-sm">পেমেন্ট</span>
                <span className="font-semibold text-green-600">ক্যাশ অন ডেলিভারি</span>
              </div>
            </div>
          )}

          <div className="bg-blue-50 rounded-xl p-4 mb-6 flex items-start gap-3 text-left">
            <Package size={20} className="text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-blue-700 text-sm">
              আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব এবং পণ্য পাঠিয়ে দেওয়া হবে।
            </p>
          </div>

          <div className="flex gap-2 mb-4">
            <a href="tel:01307116213" className="flex-1 flex items-center justify-center gap-2 border-2 border-orange-200 text-orange-600 py-3 rounded-xl font-semibold hover:bg-orange-50 transition-colors">
              <Phone size={16} />
              কল করুন
            </a>
            <Link to="/" className="flex-1 flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
              <ArrowLeft size={16} />
              হোমে যান
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
