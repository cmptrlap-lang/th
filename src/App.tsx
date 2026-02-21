import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Languages, Palette, FileText, Gavel, Megaphone, Code, 
  ShoppingCart, User, LogOut, Settings, Trash2, Edit, Plus,
  CheckCircle, XCircle, Clock, ChevronRight, Globe, Menu, X,
  Briefcase, Shield, CreditCard, Monitor, Smartphone, PenTool,
  Camera, Music, Video, Heart, GraduationCap, Plane, Home,
  Truck, ShoppingBag, Coffee, Utensils, UserCheck, Search,
  Wrench, Zap, Award, Book, MapPin, Mail, Phone, Scale,
  Building, Users, Facebook, Twitter, Instagram, MessageCircle,
  CreditCard as PaymentIcon
} from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe((import.meta as any).env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder');
import { cn } from './lib/utils';

// --- Types ---
interface Category {
  id: number;
  name_ar: string;
  name_en: string;
  icon: string;
}

interface Service {
  id: number;
  category_id: number;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: number;
}

interface Order {
  id: number;
  user_id: number;
  service_id: number;
  quantity: number;
  notes: string;
  file_path: string;
  payment_method: 'cod' | 'bank' | 'stripe';
  receipt_path: string;
  status: 'pending' | 'approved' | 'rejected';
  payment_status: 'unpaid' | 'paid';
  payment_intent_id?: string;
  delivery_date?: string;
  created_at: string;
  service_name_ar: string;
  service_name_en: string;
  price: number;
  username?: string;
}

interface AuthUser {
  id: number;
  username: string;
  role: 'user' | 'admin';
}

// --- Icons Map ---
const iconMap: Record<string, React.ReactNode> = {
  Languages: <Languages />,
  Palette: <Palette />,
  FileText: <FileText />,
  Gavel: <Gavel />,
  Megaphone: <Megaphone />,
  Code: <Code />,
  Briefcase: <Briefcase />,
  Shield: <Shield />,
  CreditCard: <CreditCard />,
  Monitor: <Monitor />,
  Smartphone: <Smartphone />,
  PenTool: <PenTool />,
  Camera: <Camera />,
  Music: <Music />,
  Video: <Video />,
  Heart: <Heart />,
  GraduationCap: <GraduationCap />,
  Plane: <Plane />,
  Home: <Home />,
  Truck: <Truck />,
  ShoppingBag: <ShoppingBag />,
  Coffee: <Coffee />,
  Utensils: <Utensils />,
  UserCheck: <UserCheck />,
  Search: <Search />,
  Wrench: <Wrench />,
  Zap: <Zap />,
  Award: <Award />,
  Book: <Book />,
  MapPin: <MapPin />,
  Mail: <Mail />,
  Phone: <Phone />,
  Scale: <Scale />,
  Building: <Building />,
  Users: <Users />,
};

function PaymentModal({ order, token, onClose, onSuccess }: { order: Order, token: string, onClose: () => void, onSuccess: () => void }) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank' | 'stripe'>(order.payment_method || 'cod');
  const [receipt, setReceipt] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('payment_method', paymentMethod);
      if (receipt) {
        formData.append('receipt', receipt);
      }

      const res = await fetch(`/api/orders/${order.id}/payment`, {
        method: 'PATCH',
        headers: { 
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'فشل تحديث بيانات الدفع');
      }

      onSuccess();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden p-8"
      >
        <h3 className="text-2xl font-black mb-6 flex items-center gap-2">
          <PaymentIcon className="text-[#d90429]" />
          {t('complete_payment')}
        </h3>
        
        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6">
          <div className="flex justify-between items-center mb-1">
            <span className="font-bold text-gray-500">{t('total_price')}:</span>
            <span className="text-2xl font-black text-[#d90429]">
              {order.price * order.quantity} <span className="text-sm font-bold opacity-60">{t('sar')}</span>
            </span>
          </div>
          <p className="text-xs text-gray-400 font-medium">{t('service')}: {isRtl ? order.service_name_ar : order.service_name_en}</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm font-bold">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold mb-3">{t('payment_method')}</label>
            <div className="grid grid-cols-1 gap-3">
              <button 
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={cn(
                  "px-4 py-3 rounded-xl border font-bold text-sm transition-all flex items-center justify-between",
                  paymentMethod === 'cod' ? "bg-[#d90429] text-white border-[#d90429]" : "bg-white text-gray-500 border-gray-200"
                )}
              >
                <span>{t('cod')}</span>
                {paymentMethod === 'cod' && <CheckCircle size={18} />}
              </button>
              <button 
                type="button"
                onClick={() => setPaymentMethod('bank')}
                className={cn(
                  "px-4 py-3 rounded-xl border font-bold text-sm transition-all flex items-center justify-between",
                  paymentMethod === 'bank' ? "bg-[#d90429] text-white border-[#d90429]" : "bg-white text-gray-500 border-gray-200"
                )}
              >
                <span>{t('bank')}</span>
                {paymentMethod === 'bank' && <CheckCircle size={18} />}
              </button>
              <button 
                type="button"
                disabled
                className="px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-gray-300 font-bold text-sm cursor-not-allowed flex items-center justify-between"
              >
                <div className="flex flex-col items-start">
                  <span>{t('stripe')}</span>
                  <span className="text-[10px] opacity-60">({t('not_available_currently')})</span>
                </div>
                <XCircle size={18} />
              </button>
            </div>
          </div>

          {paymentMethod === 'bank' && (
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 space-y-3">
              <p className="text-xs font-bold text-emerald-800">{t('bank_details')}:</p>
              <div className="text-xs text-emerald-700 font-medium">
                <div>{t('bank_name')}: {t('alrajhi_bank')}</div>
                <div>{t('account_number')}: 123456789012345</div>
                <div>IBAN: SA1234567890123456789012</div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1 text-emerald-800">{t('attach_receipt')}</label>
                <input 
                  type="file" required
                  className="w-full text-xs text-emerald-800"
                  onChange={e => setReceipt(e.target.files?.[0] || null)}
                />
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 bg-[#d90429] text-white py-4 rounded-xl font-black disabled:opacity-50"
            >
              {loading ? t('processing') : t('confirm_data')}
            </button>
            <button type="button" onClick={onClose} className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-xl font-black">{t('cancel')}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function App() {
  return (
    <Elements stripe={stripePromise}>
      <AppContent />
    </Elements>
  );
}

function AppContent() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === 'rtl';

  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [view, setView] = useState<'home' | 'admin' | 'orders' | 'login' | 'register'>('home');
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<number | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Auth Forms
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  // Admin Forms
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [orderingService, setOrderingService] = useState<Service | null>(null);
  const [orderForm, setOrderForm] = useState({ 
    quantity: 1, 
    notes: '', 
    file: null as File | null,
    payment_method: 'cod' as 'cod' | 'bank' | 'stripe',
    receipt: null as File | null
  });
  const [payingOrder, setPayingOrder] = useState<Order | null>(null);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const heroImages = [
    "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=1200",
    "https://images.unsplash.com/photo-1521791136064-7986c2923216?auto=format&fit=crop&q=80&w=1200",
    "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&q=80&w=1200"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchServices();
    if (token) {
      const savedUser = localStorage.getItem('user');
      if (savedUser) setUser(JSON.parse(savedUser));
      fetchOrders();
    }
  }, [token]);

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
    if (data.length > 0) setActiveTab(data[0].id);
  };

  const fetchServices = async () => {
    const res = await fetch('/api/services');
    const data = await res.json();
    setServices(data);
  };

  const fetchOrders = async () => {
    if (!token) return;
    const res = await fetch('/api/orders', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setOrders(data);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authForm)
    });
    const data = await res.json();
    if (res.ok) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setView('home');
      setError('');
    } else {
      setError(data.error);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authForm)
    });
    const data = await res.json();
    if (res.ok) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setView('home');
      setError('');
    } else {
      setError(data.error);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setView('home');
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !orderingService) {
      setView('login');
      return;
    }

    const formData = new FormData();
    formData.append('service_id', orderingService.id.toString());
    formData.append('quantity', orderForm.quantity.toString());
    formData.append('notes', orderForm.notes);
    formData.append('payment_method', orderForm.payment_method);
    if (orderForm.file) {
      formData.append('file', orderForm.file);
    }
    if (orderForm.receipt) {
      formData.append('receipt', orderForm.receipt);
    }

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 
        Authorization: `Bearer ${token}`
      },
      body: formData
    });
    const data = await res.json();
    if (res.ok) {
      setOrderingService(null);
      setOrderForm({ quantity: 1, notes: '', file: null, payment_method: 'cod', receipt: null });
      fetchOrders();
      // Start payment flow only if stripe (currently disabled in UI but logic remains)
      if (orderForm.payment_method === 'stripe') {
        const newOrder = { id: data.id, ...orderForm, service_id: orderingService.id } as any;
        setPayingOrder(newOrder);
      }
      setView('orders');
    }
  };

  const deleteOrder = async (orderId: number) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) fetchOrders();
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) fetchOrders();
  };

  const updateOrderDeliveryDate = async (orderId: number, delivery_date: string) => {
    const res = await fetch(`/api/orders/${orderId}/delivery`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ delivery_date })
    });
    if (res.ok) fetchOrders();
  };

  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const method = editingService.id ? 'PUT' : 'POST';
    const url = editingService.id ? `/api/services/${editingService.id}` : '/api/services';
    const res = await fetch(url, {
      method,
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(editingService)
    });
    if (res.ok) {
      setEditingService(null);
      fetchServices();
    }
  };

  const deleteService = async (id: number) => {
    const res = await fetch(`/api/services/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) fetchServices();
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(editingCategory)
    });
    if (res.ok) {
      setEditingCategory(null);
      fetchCategories();
    }
  };

  const deleteCategory = async (id: number) => {
    const res = await fetch(`/api/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      fetchCategories();
    } else {
      const data = await res.json();
      alert(data.error);
    }
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setIsMenuOpen(false);
  };

  return (
    <div className={cn("min-h-screen bg-[#f8f9fa] text-[#2b2d42]", isRtl ? "font-['Cairo']" : "font-sans")} dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4 cursor-pointer" onClick={() => setView('home')}>
              <img 
                src="https://l.top4top.io/p_3704sm7dx1.png" 
                alt="Logo" 
                className="w-16 h-16 object-contain"
                onError={(e) => {
                  e.currentTarget.src = "https://picsum.photos/seed/turjuman/200";
                }}
              />
              <span className="text-xl font-black text-[#d90429] hidden sm:block">{t('app_title')}</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <button onClick={() => setView('home')} className="hover:text-[#d90429] font-medium">{t('services')}</button>
              {user && (
                <>
                  <button onClick={() => setView('orders')} className="flex items-center gap-2 hover:text-[#d90429] font-medium">
                    <ShoppingCart size={18} />
                    {t('cart')}
                  </button>
                  {user.role === 'admin' && (
                    <button onClick={() => setView('admin')} className="flex items-center gap-2 hover:text-[#d90429] font-medium">
                      <Settings size={18} />
                      {t('admin_dashboard')}
                    </button>
                  )}
                </>
              )}
              
              <div className="h-6 w-px bg-gray-200 mx-2" />
              
              <div className="flex items-center gap-2">
                <Globe size={18} className="text-gray-400" />
                <select 
                  onChange={(e) => changeLanguage(e.target.value)} 
                  value={i18n.language}
                  className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
                >
                  <option value="ar">العربية</option>
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                  <option value="de">Deutsch</option>
                  <option value="ur">اردو</option>
                  <option value="hi">हिन्दी</option>
                </select>
              </div>

              {user ? (
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-gray-600 flex items-center gap-1">
                    <User size={16} />
                    {user.username}
                  </span>
                  <button onClick={handleLogout} className="text-[#d90429] hover:bg-red-50 p-2 rounded-full transition-colors">
                    <LogOut size={20} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setView('login')}
                  className="bg-[#d90429] text-white px-6 py-2 rounded-full font-bold hover:bg-[#ef233c] transition-all shadow-md shadow-red-200"
                >
                  {t('login')}
                </button>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center gap-4">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-600">
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
            >
              <div className="px-4 py-6 space-y-4">
                <button onClick={() => { setView('home'); setIsMenuOpen(false); }} className="block w-full text-start py-2 font-medium">{t('services')}</button>
                {user && (
                  <>
                    <button onClick={() => { setView('orders'); setIsMenuOpen(false); }} className="block w-full text-start py-2 font-medium">{t('cart')}</button>
                    {user.role === 'admin' && (
                      <button onClick={() => { setView('admin'); setIsMenuOpen(false); }} className="block w-full text-start py-2 font-medium">{t('admin_dashboard')}</button>
                    )}
                  </>
                )}
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider font-bold">Language / اللغة</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['ar', 'en', 'fr', 'de', 'ur', 'hi'].map(lng => (
                      <button 
                        key={lng} 
                        onClick={() => changeLanguage(lng)}
                        className={cn("px-3 py-2 rounded-lg text-sm font-medium", i18n.language === lng ? "bg-red-50 text-[#d90429]" : "bg-gray-50")}
                      >
                        {lng.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                {user ? (
                  <button onClick={handleLogout} className="w-full bg-red-50 text-[#d90429] py-3 rounded-xl font-bold">{t('logout')}</button>
                ) : (
                  <button onClick={() => { setView('login'); setIsMenuOpen(false); }} className="w-full bg-[#d90429] text-white py-3 rounded-xl font-bold">{t('login')}</button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {view === 'home' && (
          <div className="space-y-12">
            {/* Hero Section */}
            <section className="relative overflow-hidden rounded-3xl min-h-[400px] flex items-center text-white p-8 md:p-16">
              {/* Background Slider */}
              <div className="absolute inset-0 z-0">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentImageIndex}
                    src={heroImages[currentImageIndex]}
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.5 }}
                    className="absolute inset-0 w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </AnimatePresence>
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#d90429]/90 via-[#d90429]/60 to-transparent" />
              </div>

              <div className="relative z-10 max-w-2xl">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl md:text-6xl font-black leading-tight mb-6"
                >
                  {t('app_title')}
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-xl md:text-2xl opacity-90 mb-8"
                >
                  {t('subtitle')}
                </motion.p>
                <div className="flex flex-wrap gap-4">
                  <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 text-sm font-bold border border-white/10">
                    <CheckCircle size={16} /> {t('certified_translation')}
                  </div>
                  <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 text-sm font-bold border border-white/10">
                    <CheckCircle size={16} /> {t('marketing_design')}
                  </div>
                </div>
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none z-10">
                <Globe size={400} className="translate-x-1/4 -translate-y-1/4" />
              </div>
            </section>

            {/* Services Tabs */}
            <section>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <h2 className="text-3xl font-black">{t('services')}</h2>
                <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100 overflow-x-auto no-scrollbar">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveTab(cat.id)}
                      className={cn(
                        "px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2",
                        activeTab === cat.id ? "bg-[#d90429] text-white shadow-lg shadow-red-100" : "text-gray-500 hover:bg-gray-50"
                      )}
                    >
                      {iconMap[cat.icon]}
                      {isRtl ? cat.name_ar : cat.name_en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence mode="wait">
                  {services.filter(s => s.category_id === activeTab).map(service => (
                    <motion.div
                      key={service.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:border-red-100 transition-all group"
                    >
                      <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-[#d90429] mb-6 group-hover:scale-110 transition-transform">
                        {activeTab === 1 ? <FileText size={28} /> : <Palette size={28} />}
                      </div>
                      <h3 className="text-xl font-black mb-3">{isRtl ? service.name_ar : service.name_en}</h3>
                      <p className="text-gray-500 mb-8 line-clamp-2">{isRtl ? service.description_ar : service.description_en}</p>
                      <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                        <div className="text-2xl font-black text-[#d90429]">
                          {service.price} <span className="text-sm font-bold opacity-60">{t('sar')}</span>
                        </div>
                        <button 
                          onClick={() => setOrderingService(service)}
                          className="bg-[#2b2d42] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#d90429] transition-colors flex items-center gap-2"
                        >
                          {t('order_service')}
                          <ChevronRight size={18} className={isRtl ? "rotate-180" : ""} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>
          </div>
        )}

        {view === 'login' && (
          <div className="max-w-md mx-auto py-20">
            <div className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100">
              <h2 className="text-3xl font-black mb-8 text-center">{t('login')}</h2>
              {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm font-bold">{error}</div>}
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold mb-2 text-gray-600">{t('username')}</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#d90429] focus:ring-2 focus:ring-red-100 outline-none transition-all"
                    value={authForm.username}
                    onChange={e => setAuthForm({...authForm, username: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2 text-gray-600">{t('password')}</label>
                  <input 
                    type="password" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#d90429] focus:ring-2 focus:ring-red-100 outline-none transition-all"
                    value={authForm.password}
                    onChange={e => setAuthForm({...authForm, password: e.target.value})}
                  />
                </div>
                <button type="submit" className="w-full bg-[#d90429] text-white py-4 rounded-xl font-black text-lg hover:bg-[#ef233c] transition-all shadow-lg shadow-red-100">
                  {t('login')}
                </button>
              </form>
              <p className="mt-8 text-center text-gray-500 font-medium">
                ليس لديك حساب؟ <button onClick={() => setView('register')} className="text-[#d90429] font-black">{t('register')}</button>
              </p>
            </div>
          </div>
        )}

        {view === 'register' && (
          <div className="max-w-md mx-auto py-20">
            <div className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100">
              <h2 className="text-3xl font-black mb-8 text-center">{t('register')}</h2>
              {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm font-bold">{error}</div>}
              <form onSubmit={handleRegister} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold mb-2 text-gray-600">{t('username')}</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#d90429] focus:ring-2 focus:ring-red-100 outline-none transition-all"
                    value={authForm.username}
                    onChange={e => setAuthForm({...authForm, username: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2 text-gray-600">{t('password')}</label>
                  <input 
                    type="password" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#d90429] focus:ring-2 focus:ring-red-100 outline-none transition-all"
                    value={authForm.password}
                    onChange={e => setAuthForm({...authForm, password: e.target.value})}
                  />
                </div>
                <button type="submit" className="w-full bg-[#d90429] text-white py-4 rounded-xl font-black text-lg hover:bg-[#ef233c] transition-all shadow-lg shadow-red-100">
                  {t('register')}
                </button>
              </form>
              <p className="mt-8 text-center text-gray-500 font-medium">
                {t('already_have_account')} <button onClick={() => setView('login')} className="text-[#d90429] font-black">{t('login')}</button>
              </p>
            </div>
          </div>
        )}

        {view === 'orders' && (
          <div className="space-y-8">
            <h2 className="text-3xl font-black">{t('my_orders')}</h2>
            {orders.length === 0 ? (
              <div className="bg-white p-20 rounded-3xl text-center border border-dashed border-gray-200">
                <ShoppingCart size={64} className="mx-auto text-gray-200 mb-6" />
                <p className="text-xl font-bold text-gray-400">{t('no_orders')}</p>
                <button onClick={() => setView('home')} className="mt-6 text-[#d90429] font-black underline">{t('services')}</button>
              </div>
            ) : (
              <div className="grid gap-6">
                {orders.map(order => (
                  <div key={order.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center",
                        order.status === 'pending' ? "bg-amber-50 text-amber-600" : 
                        order.status === 'approved' ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                      )}>
                        {order.status === 'pending' ? <Clock size={24} /> : 
                         order.status === 'approved' ? <CheckCircle size={24} /> : <XCircle size={24} />}
                      </div>
                      <div>
                        <h3 className="text-lg font-black">{isRtl ? order.service_name_ar : order.service_name_en}</h3>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-400 font-medium">
                          <span>{new Date(order.created_at).toLocaleDateString()}</span>
                          <span>{t('quantity')}: {order.quantity}</span>
                          <span>{t('payment_method')}: {
                            order.payment_method === 'cod' ? t('cod') : 
                            order.payment_method === 'bank' ? t('bank') : t('stripe')
                          }</span>
                          {order.file_path && (
                            <a href={order.file_path} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">{t('view_file')}</a>
                          )}
                           {order.receipt_path && (
                            <a href={order.receipt_path} target="_blank" rel="noreferrer" className="text-emerald-500 hover:underline">{t('view_receipt')}</a>
                          )}
                          {order.delivery_date && (
                            <span className="text-emerald-600 font-bold">{t('delivery_date')}: {order.delivery_date}</span>
                          )}
                        </div>
                        {order.notes && <p className="text-sm text-gray-500 mt-1 italic">{t('notes')}: {order.notes}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-end">
                        <div className="text-lg font-black text-[#d90429]">{order.price * order.quantity} {t('sar')}</div>
                        <div className="text-xs text-gray-400 font-bold">{t('total_price')}</div>
                      </div>
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider",
                        order.payment_status === 'paid' ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-700"
                      )}>
                        {order.payment_status === 'paid' ? t('paid') : (
                          order.payment_method === 'cod' ? t('cod') : 
                          order.payment_method === 'bank' ? t('bank') : t('unpaid')
                        )}
                      </span>
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider",
                        order.status === 'pending' ? "bg-amber-100 text-amber-700" : 
                        order.status === 'approved' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      )}>
                        {t(order.status)}
                      </span>
                      {order.payment_status === 'unpaid' && (
                        <button 
                          onClick={() => setPayingOrder(order)}
                          className="bg-[#d90429] text-white px-4 py-1.5 rounded-lg text-xs font-bold"
                        >
                          {t('pay_now')}
                        </button>
                      )}
                      {order.status === 'pending' && (
                        <button 
                          onClick={() => deleteOrder(order.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={20} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'admin' && user?.role === 'admin' && (
          <div className="space-y-12">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black">{t('admin_dashboard')}</h2>
              <button 
                onClick={() => setEditingService({ category_id: categories[0]?.id, price: 0 })}
                className="bg-[#d90429] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"
              >
                <Plus size={20} /> {t('add_service')}
              </button>
            </div>

            {/* Orders Management */}
            <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-50 bg-gray-50/50">
                <h3 className="font-black text-xl">{t('manage_orders')}</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start">
                  <thead>
                    <tr className="text-xs font-black text-gray-400 uppercase tracking-wider border-b border-gray-50">
                      <th className="px-6 py-4 text-start">{t('customer')}</th>
                       <th className="px-6 py-4 text-start">{t('service')}</th>
                      <th className="px-6 py-4 text-start">{t('date')}</th>
                      <th className="px-6 py-4 text-start">{t('delivery_date')}</th>
                      <th className="px-6 py-4 text-start">{t('status')}</th>
                      <th className="px-6 py-4 text-end">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold">{order.username}</td>
                        <td className="px-6 py-4">
                          <div className="font-medium">{isRtl ? order.service_name_ar : order.service_name_en}</div>
                          <div className="text-xs text-gray-400">{t('quantity')}: {order.quantity} | {
                            order.payment_method === 'cod' ? t('cod') : 
                            order.payment_method === 'bank' ? t('bank') : t('stripe')
                          }</div>
                          <div className="flex gap-2 mt-1">
                            {order.file_path && (
                              <a href={order.file_path} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline">{t('view_file')}</a>
                            )}
                            {order.receipt_path && (
                              <a href={order.receipt_path} target="_blank" rel="noreferrer" className="text-xs text-emerald-500 hover:underline">{t('view_receipt')}</a>
                            )}
                          </div>
                          <div className="mt-1">
                            <span className={cn(
                              "text-[10px] font-bold px-2 py-0.5 rounded-full",
                              order.payment_status === 'paid' ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-500"
                            )}>
                              {order.payment_status === 'paid' ? t('paid') : (
                                order.payment_method === 'cod' ? t('cod') : 
                                order.payment_method === 'bank' ? t('bank') : t('unpaid')
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">{new Date(order.created_at).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                          <input 
                            type="date" 
                            className="text-xs border border-gray-200 rounded px-2 py-1 outline-none focus:border-[#d90429]"
                            value={order.delivery_date || ''}
                            onChange={(e) => updateOrderDeliveryDate(order.id, e.target.value)}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-black uppercase",
                            order.status === 'pending' ? "bg-amber-100 text-amber-700" : 
                            order.status === 'approved' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                          )}>
                            {t(order.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-end">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => updateOrderStatus(order.id, 'approved')} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"><CheckCircle size={18} /></button>
                            <button onClick={() => updateOrderStatus(order.id, 'rejected')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><XCircle size={18} /></button>
                            <button onClick={() => deleteOrder(order.id)} className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg"><Trash2 size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Services Management */}
            <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-50 bg-gray-50/50">
                <h3 className="font-black text-xl">{t('manage_services')}</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start">
                  <thead>
                    <tr className="text-xs font-black text-gray-400 uppercase tracking-wider border-b border-gray-50">
                      <th className="px-6 py-4 text-start">{t('name_ar')}</th>
                      <th className="px-6 py-4 text-start">{t('name_en')}</th>
                      <th className="px-6 py-4 text-start">{t('price')}</th>
                      <th className="px-6 py-4 text-end">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {services.map(service => (
                      <tr key={service.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold">{service.name_ar}</td>
                        <td className="px-6 py-4 font-medium">{service.name_en}</td>
                        <td className="px-6 py-4 font-black text-[#d90429]">{service.price} {t('sar')}</td>
                        <td className="px-6 py-4 text-end">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => setEditingService(service)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={18} /></button>
                            <button onClick={() => deleteService(service.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Categories Management */}
            <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
                <h3 className="font-black text-xl">{t('manage_categories')}</h3>
                <button 
                  onClick={() => setEditingCategory({ name_ar: '', name_en: '', icon: 'Languages' })}
                  className="bg-[#2b2d42] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
                >
                  <Plus size={16} /> {t('add_category')}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start">
                  <thead>
                    <tr className="text-xs font-black text-gray-400 uppercase tracking-wider border-b border-gray-50">
                      <th className="px-6 py-4 text-start">{t('name_ar')}</th>
                      <th className="px-6 py-4 text-start">{t('name_en')}</th>
                      <th className="px-6 py-4 text-start">{t('icon')}</th>
                      <th className="px-6 py-4 text-end">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {categories.map(cat => (
                      <tr key={cat.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold">{cat.name_ar}</td>
                        <td className="px-6 py-4 font-medium">{cat.name_en}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-gray-400">
                            {iconMap[cat.icon]}
                            <span className="text-xs">{cat.icon}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-end">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => deleteCategory(cat.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Service Edit Modal */}
      <AnimatePresence>
        {editingService && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingService(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-2xl font-black">{editingService.id ? t('edit') : t('add_service')}</h3>
                <button onClick={() => setEditingService(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
              </div>
              <form onSubmit={saveService} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold mb-2">{t('name_ar')}</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429]"
                      value={editingService.name_ar || ''}
                      onChange={e => setEditingService({...editingService, name_ar: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">{t('name_en')}</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429]"
                      value={editingService.name_en || ''}
                      onChange={e => setEditingService({...editingService, name_en: e.target.value})}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold mb-2">{t('category')}</label>
                    <select 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429]"
                      value={editingService.category_id}
                      onChange={e => setEditingService({...editingService, category_id: parseInt(e.target.value)})}
                    >
                      {categories.map(c => <option key={c.id} value={c.id}>{isRtl ? c.name_ar : c.name_en}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">{t('price')}</label>
                    <input 
                      type="number" required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429]"
                      value={editingService.price || 0}
                      onChange={e => setEditingService({...editingService, price: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="flex gap-4 pt-6">
                  <button type="submit" className="flex-1 bg-[#d90429] text-white py-4 rounded-xl font-black">{t('save')}</button>
                  <button type="button" onClick={() => setEditingService(null)} className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-xl font-black">{t('cancel')}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order Service Modal */}
      <AnimatePresence>
        {orderingService && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOrderingService(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-2xl font-black">{t('order_service')}</h3>
                <button onClick={() => setOrderingService(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
              </div>
              <form onSubmit={placeOrder} className="p-8 space-y-6">
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-black text-lg text-[#d90429]">{isRtl ? orderingService.name_ar : orderingService.name_en}</h4>
                    <div className="text-xl font-black text-[#d90429]">
                      {orderingService.price * orderForm.quantity} <span className="text-xs font-bold opacity-60">{t('sar')}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500">{isRtl ? orderingService.description_ar : orderingService.description_en}</p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-bold mb-2">{t('quantity')}</label>
                    <input 
                      type="number" min="1" required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429]"
                      value={orderForm.quantity}
                      onChange={e => setOrderForm({...orderForm, quantity: parseInt(e.target.value)})}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2">{t('payment_method')}</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button 
                        type="button"
                        onClick={() => setOrderForm({...orderForm, payment_method: 'cod'})}
                        className={cn(
                          "px-4 py-3 rounded-xl border font-bold text-sm transition-all",
                          orderForm.payment_method === 'cod' ? "bg-[#d90429] text-white border-[#d90429]" : "bg-white text-gray-500 border-gray-200"
                        )}
                      >
                        {t('cod')}
                      </button>
                      <button 
                        type="button"
                        onClick={() => setOrderForm({...orderForm, payment_method: 'bank'})}
                        className={cn(
                          "px-4 py-3 rounded-xl border font-bold text-sm transition-all",
                          orderForm.payment_method === 'bank' ? "bg-[#d90429] text-white border-[#d90429]" : "bg-white text-gray-500 border-gray-200"
                        )}
                      >
                        {t('bank')}
                      </button>
                      <button 
                        type="button"
                        disabled
                        className="px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-gray-300 font-bold text-sm cursor-not-allowed flex flex-col items-center justify-center"
                      >
                        <span>{t('stripe')}</span>
                        <span className="text-[10px] opacity-60">({t('not_available_currently')})</span>
                      </button>
                    </div>
                  </div>

                  {orderForm.payment_method === 'bank' && (
                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 space-y-3">
                      <p className="text-xs font-bold text-emerald-800">{t('bank_details')}:</p>
                      <div className="text-xs text-emerald-700 font-medium">
                        <div>{t('bank_name')}: {t('alrajhi_bank')}</div>
                        <div>{t('account_number')}: 123456789012345</div>
                        <div>IBAN: SA1234567890123456789012</div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1 text-emerald-800">{t('attach_receipt')}</label>
                        <input 
                          type="file" required
                          className="w-full text-xs text-emerald-800"
                          onChange={e => setOrderForm({...orderForm, receipt: e.target.files?.[0] || null})}
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-bold mb-2">{t('attach_service_file')}</label>
                    <input 
                      type="file"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[#d90429] hover:file:bg-red-100"
                      onChange={e => setOrderForm({...orderForm, file: e.target.files?.[0] || null})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">{t('additional_notes')}</label>
                    <textarea 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429] min-h-[100px]"
                      value={orderForm.notes}
                      onChange={e => setOrderForm({...orderForm, notes: e.target.value})}
                      placeholder={t('notes_placeholder')}
                    />
                  </div>
                </div>
                <div className="flex gap-4 pt-6">
                  <button type="submit" className="flex-1 bg-[#d90429] text-white py-4 rounded-xl font-black">{t('order_service')}</button>
                  <button type="button" onClick={() => setOrderingService(null)} className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-xl font-black">{t('cancel')}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Payment Modal */}
      <AnimatePresence>
        {payingOrder && token && (
          <PaymentModal 
            order={payingOrder} 
            token={token} 
            onClose={() => setPayingOrder(null)} 
            onSuccess={() => {
              setPayingOrder(null);
              fetchOrders();
            }} 
          />
        )}
      </AnimatePresence>

      {/* Category Edit Modal */}
      <AnimatePresence>
        {editingCategory && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingCategory(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-2xl font-black">{t('add_category')}</h3>
                <button onClick={() => setEditingCategory(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
              </div>
              <form onSubmit={saveCategory} className="p-8 space-y-6">
                <div>
                  <label className="block text-sm font-bold mb-2">{t('name_ar')}</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429]"
                    value={editingCategory.name_ar || ''}
                    onChange={e => setEditingCategory({...editingCategory, name_ar: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">{t('name_en')}</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429]"
                    value={editingCategory.name_en || ''}
                    onChange={e => setEditingCategory({...editingCategory, name_en: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">{t('icon')}</label>
                  <select 
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#d90429]"
                    value={editingCategory.icon}
                    onChange={e => setEditingCategory({...editingCategory, icon: e.target.value})}
                  >
                    {Object.keys(iconMap).map(icon => <option key={icon} value={icon}>{icon}</option>)}
                  </select>
                </div>
                <div className="flex gap-4 pt-6">
                  <button type="submit" className="flex-1 bg-[#d90429] text-white py-4 rounded-xl font-black">{t('save')}</button>
                  <button type="button" onClick={() => setEditingCategory(null)} className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-xl font-black">{t('cancel')}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="bg-white border-t border-gray-100 pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                <img 
                  src="https://l.top4top.io/p_3704sm7dx1.png" 
                  alt="Logo" 
                  className="w-14 h-14 object-contain"
                  onError={(e) => {
                    e.currentTarget.src = "https://picsum.photos/seed/turjuman/200";
                  }}
                />
                <span className="text-xl font-black text-[#d90429]">{t('app_title')}</span>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed">
                {t('subtitle')}
              </p>
            </div>

            <div>
              <h4 className="font-black text-lg mb-6">{t('quick_links')}</h4>
              <ul className="space-y-4 text-gray-500 font-medium">
                <li><button onClick={() => setView('home')} className="hover:text-[#d90429] transition-colors">{t('services')}</button></li>
                <li><button className="hover:text-[#d90429] transition-colors">{t('about')}</button></li>
                <li><button className="hover:text-[#d90429] transition-colors">{t('faq')}</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-black text-lg mb-6">{t('contact_us')}</h4>
              <ul className="space-y-4 text-gray-500 font-medium">
                <li className="flex items-center gap-3">
                  <Phone size={18} className="text-[#d90429]" />
                  <div className="flex flex-col" dir="ltr">
                    <span>+966 56 558 9792</span>
                    <span>+966 50 999 3247</span>
                    <span>013 854 2101</span>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <Globe size={18} className="text-[#d90429]" />
                  <span>www.turjumanalhijraah.com</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={18} className="text-[#d90429]" />
                  <span>Turjuman.al.h@gmail.com</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-black text-lg mb-6">{t('our_branches')}</h4>
              <ul className="space-y-4 text-gray-500 font-medium">
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="text-[#d90429] mt-1 shrink-0" />
                  <div className="text-xs">
                    <p className="font-bold mb-1">{t('branch_1')}:</p>
                    <p>{t('branch_1_desc')}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="text-[#d90429] mt-1 shrink-0" />
                  <div className="text-xs">
                    <p className="font-bold mb-1">{t('branch_2')}:</p>
                    <p>{t('branch_2_desc')}</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-12 border-t border-gray-100 text-center">
            <p className="text-gray-400 font-bold text-sm tracking-widest uppercase">{t('all_rights_reserved')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
