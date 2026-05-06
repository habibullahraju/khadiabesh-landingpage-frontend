import {
  CheckCircle,
  MapPin,
  Package,
  Phone,
  Shield,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api from "../api";
import black_panjabi from "../assets/black-square.png";
import sky_blue_panjabi from "../assets/sky-blue.png";
import white_design_panjabi from "../assets/white-design.png";
import white_panjabi from "../assets/white-pure.png";

// =====================
// Facebook Pixel Helper
// =====================
const FB_PIXEL_ID = "YOUR_PIXEL_ID"; // ← এখানে আপনার Pixel ID দিন

const fbq = (...args) => {
  if (typeof window !== "undefined" && window.fbq) {
    window.fbq(...args);
  }
};

const initPixel = () => {
  if (typeof window === "undefined") return;
  if (window.fbq) return;

  (function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(
    window,
    document,
    "script",
    "https://connect.facebook.net/en_US/fbevents.js",
  );

  window.fbq("init", FB_PIXEL_ID);
  window.fbq("track", "PageView");
};

// =====================
// Products & Features
// =====================
const PRODUCTS = [
  {
    id: 47029,
    name: "সলিড সুতি পাঞ্জাবী (সাদা কালার)",
    color: "সাদা",
    price: 750,
    image: white_panjabi,
  },
  {
    id: 47033,
    name: "প্রিমিয়াম সুতি পাঞ্জাবী (সাদা কালার)",
    color: "প্রিমিয়াম সাদা",
    price: 850,
    image: white_design_panjabi,
  },
  {
    id: 47034,
    name: "সলিড সুতি পাঞ্জাবী (আকাশী কালার)",
    color: "আকাশী",
    price: 750,
    image: sky_blue_panjabi,
  },
  {
    id: 47032,
    name: "সলিড সুতি পাঞ্জাবী (কালো কালার)",
    color: "কালো",
    price: 750,
    image: black_panjabi,
  },
];

const FEATURES = [
  { icon: CheckCircle, text: "উন্নত মানের সেলাই" },
  { icon: Shield, text: "কালার গ্যারান্টি" },
  { icon: Zap, text: "প্রিমিয়াম স্ন্যাপ বাটন" },
  { icon: Package, text: "পিওর কটন ফেব্রিক্স" },
];

// =====================
// Main Component
// =====================
export default function StorePage() {
  const navigate = useNavigate();
  const orderRef = useRef(null);

  const [selectedProducts, setSelectedProducts] = useState({ [47029]: 1 });
  const [shippingZone, setShippingZone] = useState("outside_dhaka");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    size: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // =====================
  // Slider State
  // =====================
  const [sliderIndex, setSliderIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSliderIndex((prev) => (prev + 1) % PRODUCTS.length);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Init Pixel + ViewContent on mount
  useEffect(() => {
    initPixel();
    fbq("track", "ViewContent", {
      content_name: "সুতি পাঞ্জাবি",
      content_ids: PRODUCTS.map((p) => p.id),
      content_type: "product",
      currency: "BDT",
      value: 750,
    });
  }, []);

  // =====================
  // Helpers
  // =====================
  const shippingCost = shippingZone === "inside_dhaka" ? 70 : 120;

  const subtotal = Object.entries(selectedProducts).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find((p) => p.id === parseInt(id));
    return sum + (p?.price || 0) * qty;
  }, 0);

  const total = subtotal + shippingCost;

  const getSelectedItems = () =>
    Object.entries(selectedProducts).map(([id, qty]) => {
      const p = PRODUCTS.find((p) => p.id === parseInt(id));
      return { id: p.id, name: p.name, price: p.price, quantity: qty };
    });

  // =====================
  // Product toggle (full card clickable)
  // =====================
  const toggleProduct = (productId) => {
    setSelectedProducts((prev) => {
      const next = { ...prev };
      if (next[productId]) {
        delete next[productId];
      } else {
        next[productId] = 1;
        const p = PRODUCTS.find((p) => p.id === productId);
        fbq("track", "AddToCart", {
          content_ids: [productId],
          content_name: p?.name,
          content_type: "product",
          currency: "BDT",
          value: p?.price,
        });
      }
      return next;
    });
  };

  const updateQty = (e, productId, delta) => {
    e.stopPropagation();
    setSelectedProducts((prev) => {
      const current = prev[productId] || 0;
      const next = Math.max(1, current + delta);
      return { ...prev, [productId]: next };
    });
  };

  // =====================
  // Scroll to order
  // =====================
  const scrollToOrder = () => {
    orderRef.current?.scrollIntoView({ behavior: "smooth" });
    fbq("track", "InitiateCheckout", {
      content_ids: Object.keys(selectedProducts).map(Number),
      num_items: Object.keys(selectedProducts).length,
      currency: "BDT",
      value: total,
    });
  };

  // =====================
  // Validation
  // =====================
  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "নাম লিখুন";
    if (!form.phone.trim() || !/^01[3-9]\d{8}$/.test(form.phone))
      errs.phone = "সঠিক মোবাইল নম্বর লিখুন";
    if (!form.address.trim()) errs.address = "সম্পূর্ণ ঠিকানা লিখুন";
    if (!form.size) errs.size = "সাইজ সিলেক্ট করুন";
    if (Object.keys(selectedProducts).length === 0)
      errs.product = "কমপক্ষে একটি পণ্য সিলেক্ট করুন";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // =====================
  // Submit
  // =====================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    fbq("track", "AddPaymentInfo", {
      content_ids: Object.keys(selectedProducts).map(Number),
      currency: "BDT",
      value: total,
    });

    try {
      const items = Object.entries(selectedProducts).map(([id, qty]) => {
        const p = PRODUCTS.find((p) => p.id === parseInt(id));
        return {
          productId: p.id,
          name: p.name,
          price: p.price,
          quantity: qty,
          color: p.color,
        };
      });

      const res = await api.post("/orders", {
        customer: { ...form },
        items,
        shippingZone,
      });

      fbq("track", "Purchase", {
        content_ids: Object.keys(selectedProducts).map(Number),
        content_type: "product",
        currency: "BDT",
        value: total,
        contents: getSelectedItems(),
        num_items: Object.keys(selectedProducts).length,
      });

      navigate("/order-success", { state: { order: res.data.data } });
    } catch (err) {
      toast.error("অর্ডার দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  // =====================
  // Render
  // =====================
  return (
    <div className="min-h-screen bg-amber-50 font-hind">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-orange-600 font-display">
              KHADI ABESH
            </h1>
            <p className="text-xs text-gray-500">প্রিমিয়াম পোশাক</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <Phone size={12} className="text-orange-500" />
            <a href="tel:01307116213" className="font-medium">
              01307116213
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-2 space-y-6">
        {/* ===================== */}
        {/* Hero with Image Slider */}
        {/* ===================== */}
        <div className="card overflow-hidden animate-fade-up">
          <div className="bg-gradient-to-br from-orange-500 to-amber-600 p-2 px-6 text-white">
            <div className="inline-block bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full mb-3">
              ✨ গরমের সেরা পছন্দ
            </div>
            <h2 className="text-2xl font-bold leading-tight mb-2">
              গরমের আরামদায়ক
              <br />
              প্রিমিয়াম সুতি পাঞ্জাবি
            </h2>
            {/* <p className="text-orange-100 text-sm mb-4">100% Cotton Panjabi</p> */}
            {/* <div className="flex items-center gap-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} fill="white" />
              ))}
              <span className="text-sm text-orange-100">
                ৫০০+ অর্ডার সম্পন্ন
              </span>
            </div> */}
          </div>

          {/* Slider */}
          <div className="relative overflow-hidden" style={{ height: "280px" }}>
            {PRODUCTS.map((product, index) => (
              <div
                key={product.id}
                className="absolute inset-0 transition-opacity duration-700"
                style={{ opacity: sliderIndex === index ? 1 : 0 }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                  <p className="text-white text-sm font-semibold">
                    {product.name}
                  </p>
                  <p className="text-orange-300 font-bold">৳ {product.price}</p>
                </div>
              </div>
            ))}

            {/* Dot Indicators */}
            <div className="absolute bottom-3 right-3 flex gap-1.5 z-10">
              {PRODUCTS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSliderIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    sliderIndex === i ? "bg-white w-4" : "bg-white/50 w-2"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm line-through">
                ৯৫০ & ১০৫০ টাকা
              </p>
              <p className="text-2xl font-bold text-orange-600">৳ ৭৫০</p>
              <p className="text-xs text-green-600 font-medium">
                ২০০ টাকা ছাড়!
              </p>
            </div>
            <button
              onClick={scrollToOrder}
              className="btn-primary flex items-center gap-2"
            >
              <ShoppingCart size={16} />
              অর্ডার করুন
            </button>
          </div>
        </div>

        {/* ===================== */}
        {/* Product Images — Clickable */}
        {/* ===================== */}
        <div
          className="card p-4 animate-fade-up"
          style={{ animationDelay: "0.1s" }}
        >
          <h3 className="font-bold text-gray-800 mb-3 text-lg">
            আমাদের প্রোডাক্ট
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {PRODUCTS.map((product) => (
              <div
                key={product.id}
                onClick={scrollToOrder}
                className="rounded-xl overflow-hidden border-2 border-gray-100
                           cursor-pointer hover:border-orange-300 hover:shadow-md
                           hover:shadow-orange-100 active:scale-95 transition-all duration-200"
              >
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full aspect-[3/4] object-cover"
                  />
                  {/* Tap to order overlay hint */}
                  <div className="absolute inset-0 bg-orange-500/0 hover:bg-orange-500/10 transition-colors duration-200 flex items-center justify-center">
                    <div className="opacity-0 hover:opacity-100 transition-opacity duration-200 bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                      অর্ডার করুন
                    </div>
                  </div>
                </div>
                <div className="p-2 text-center">
                  <p className="text-xs font-semibold text-gray-700">
                    {product.color} পাঞ্জাবি
                  </p>
                  <p className="text-sm font-bold text-orange-600">
                    ৳{product.price}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={scrollToOrder}
            className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
          >
            <ShoppingCart size={16} />
            অর্ডার করতে চাই
          </button>
        </div>

        {/* Features */}
        <div
          className="card p-4 animate-fade-up"
          style={{ animationDelay: "0.2s" }}
        >
          <h3 className="font-bold text-gray-800 mb-3 text-lg">
            প্রোডাক্টের বিশেষত্ব
          </h3>
          <div className="space-y-2">
            {FEATURES.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-3 p-2 rounded-lg bg-orange-50"
              >
                <Icon size={18} className="text-orange-500 flex-shrink-0" />
                <span className="text-gray-700 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Price Banner */}
        <div
          className="bg-orange-500 rounded-2xl p-4 text-center text-white animate-fade-up"
          style={{ animationDelay: "0.25s" }}
        >
          <p className="text-sm opacity-90">ডিস্কাউন্ট অফারে বর্তমান মূল্য</p>
          <p className="text-3xl font-bold">৳ ৭৫০</p>
          <p className="text-xs opacity-75 mt-1">ডেলিভারি চার্জ যোগ হবে</p>
        </div>

        {/* ORDER FORM */}
        <div
          ref={orderRef}
          id="order"
          className="card p-4 animate-fade-up"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="text-center mb-5">
            <div className="inline-block bg-orange-100 text-orange-600 text-sm font-bold px-4 py-1 rounded-full mb-2">
              📦 অর্ডার ফর্ম
            </div>
            <p className="text-gray-600 text-sm">
              নিচের ফর্মে আপনার তথ্য দিয়ে <strong>"কনফার্ম অর্ডার"</strong>{" "}
              ক্লিক করুন
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Product Selection */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">
                পছন্দের পাঞ্জাবি সিলেক্ট করুন{" "}
                <span className="text-red-500">*</span>
              </label>
              {errors.product && (
                <p className="text-red-500 text-xs mb-2">{errors.product}</p>
              )}
              <div className="space-y-2">
                {PRODUCTS.map((product) => {
                  const isSelected = !!selectedProducts[product.id];
                  return (
                    <div
                      key={product.id}
                      onClick={() => toggleProduct(product.id)}
                      className={`border-2 rounded-xl p-3 transition-all cursor-pointer select-none
                        ${
                          isSelected
                            ? "border-orange-400 bg-orange-50 shadow-md shadow-orange-100"
                            : "border-gray-200 bg-white hover:border-orange-200 hover:bg-orange-50/30"
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Custom Checkbox */}
                        <div
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all
                            ${
                              isSelected
                                ? "bg-orange-500 border-orange-500"
                                : "border-gray-300 bg-white"
                            }`}
                        >
                          {isSelected && (
                            <svg
                              className="w-3 h-3 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </div>

                        {/* Image */}
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
                        />

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm leading-tight">
                            {product.name}
                          </p>
                          <p className="text-orange-600 font-bold">
                            ৳ {product.price}
                          </p>
                        </div>

                        {/* Quantity */}
                        {isSelected && (
                          <div
                            className="flex items-center gap-1 border-2 border-orange-200 rounded-lg overflow-hidden bg-white"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={(e) => updateQty(e, product.id, -1)}
                              className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 font-bold text-orange-600 text-lg leading-none"
                            >
                              −
                            </button>
                            <span className="px-3 font-bold text-gray-800 text-sm min-w-[24px] text-center">
                              {selectedProducts[product.id]}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => updateQty(e, product.id, 1)}
                              className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 font-bold text-orange-600 text-lg leading-none"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                আপনার নাম <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className={`input-field ${errors.name ? "border-red-400" : ""}`}
                placeholder="আপনার পুরো নাম লিখুন"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                মোবাইল নম্বর <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                className={`input-field ${errors.phone ? "border-red-400" : ""}`}
                placeholder="01XXXXXXXXX"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
              )}
            </div>

            {/* Address */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                সম্পূর্ণ ঠিকানা <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                className={`input-field resize-none ${errors.address ? "border-red-400" : ""}`}
                placeholder="গ্রাম, থানা, জেলা সম্পূর্ণ ঠিকানা লিখুন"
                value={form.address}
                onChange={(e) =>
                  setForm((p) => ({ ...p, address: e.target.value }))
                }
              />
              {errors.address && (
                <p className="text-red-500 text-xs mt-1">{errors.address}</p>
              )}
            </div>

            {/* Size */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">
                পছন্দের সাইজ <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-3">
                {["40", "42", "44", "46"].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, size }))}
                    className={`flex-1 py-3 rounded-xl border-2 font-bold text-lg transition-all
                      ${
                        form.size === size
                          ? "border-orange-500 bg-orange-500 text-white shadow-lg"
                          : "border-gray-200 text-gray-600 hover:border-orange-300"
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {errors.size && (
                <p className="text-red-500 text-xs mt-1">{errors.size}</p>
              )}
            </div>

            {/* Shipping */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">
                ডেলিভারি
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "outside_dhaka", label: "ঢাকার বাহির", cost: 120 },
                  { value: "inside_dhaka", label: "ঢাকার ভিতর", cost: 70 },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setShippingZone(opt.value)}
                    className={`p-3 rounded-xl border-2 text-left transition-all
                      ${
                        shippingZone === opt.value
                          ? "border-orange-400 bg-orange-50"
                          : "border-gray-200 hover:border-orange-200"
                      }`}
                  >
                    <p className="font-semibold text-sm text-gray-800">
                      {opt.label}
                    </p>
                    <p className="text-orange-600 font-bold">৳ {opt.cost}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <h4 className="font-bold text-gray-800">অর্ডার সারসংক্ষেপ</h4>
              {Object.entries(selectedProducts).map(([id, qty]) => {
                const p = PRODUCTS.find((p) => p.id === parseInt(id));
                return p ? (
                  <div
                    key={id}
                    className="flex justify-between text-sm text-gray-600"
                  >
                    <span>
                      {p.color} × {qty}
                    </span>
                    <span>৳ {p.price * qty}</span>
                  </div>
                ) : null;
              })}
              <div className="flex justify-between text-sm text-gray-600">
                <span>ডেলিভারি চার্জ</span>
                <span>৳ {shippingCost}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-gray-900 text-lg">
                <span>মোট</span>
                <span className="text-orange-600">৳ {total}</span>
              </div>
            </div>

            {/* Payment method */}
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-3 flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-sm font-bold">✓</span>
              </div>
              <div>
                <p className="font-semibold text-green-800 text-sm">
                  ক্যাশ অন ডেলিভারি
                </p>
                <p className="text-green-600 text-xs">
                  হাতে পেয়ে টাকা পরিশোধ করবেন ইনশাআল্লাহ
                </p>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={
                submitting || Object.keys(selectedProducts).length === 0
              }
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed
                         text-white font-bold py-4 rounded-xl text-lg transition-all duration-200
                         active:scale-95 shadow-lg hover:shadow-orange-200 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  প্রসেস হচ্ছে...
                </>
              ) : (
                <>
                  <ShoppingCart size={20} /> কনফার্ম অর্ডার — ৳ {total}
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Contact */}
        <div className="card p-4 animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <Phone size={18} className="text-orange-500" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">যোগাযোগ</p>
              <a href="tel:01307116213" className="text-orange-600 font-bold">
                01307116213
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <MapPin size={18} className="text-orange-500" />
            </div>
            <p className="text-gray-600 text-sm">Madhupur, Tangail, Dhaka</p>
          </div>
        </div>

        <p className="text-center text-gray-400 text-xs pb-4">
          © 2026 Khadi Abesh. All rights reserved.
        </p>
      </div>
    </div>
  );
}
