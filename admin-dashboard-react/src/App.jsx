import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, ShoppingBag, Users, Plus,
  Trash2, Edit3, AlertCircle, X, Package, Database, ArrowRight, Menu, Settings, Image as ImageIcon
} from 'lucide-react';
import axios from 'axios';
import Storefront from './Storefront';
import Auth from './Auth';

const API_BASE = 'http://localhost:8900/api';
const GATEWAY_URL = 'http://localhost:8900';

const App = () => {
  const [siteMode, setSiteMode] = useState('user');

  const [vnpayResult, setVnpayResult] = useState(null); // null | 'success' | 'failed' | 'cancelled'

  // Bắt kết quả VNPAY redirect về
  useEffect(() => {
    if (window.location.pathname === '/payment/vnpay-return' || window.location.pathname === '/vnpay-return') {
      const params = new URLSearchParams(window.location.search);
      const responseCode = params.get('vnp_ResponseCode');
      if (responseCode === '00') {
        setVnpayResult('success');
      } else if (responseCode === '24') {
        setVnpayResult('cancelled');
      } else {
        setVnpayResult('failed');
      }
      window.history.replaceState({}, '', '/');
      setSiteMode('user');
    }
  }, []);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('velvet_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [bannerUrl, setBannerUrl] = useState(localStorage.getItem('velvet_banner') || '');

  const [formData, setFormData] = useState({
    productName: '', category: 'Modern', price: '', availability: '', discription: '', imageUrl: ''
  });
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  useEffect(() => {
    if (siteMode === 'user') {
      axios.get(`${API_BASE}/catalog/products`)
        .then(res => setProducts(Array.isArray(res.data) ? res.data : []))
        .catch(err => console.error(err));
    }
  }, [siteMode]);

  const fetchData = async () => {
    try {
      if (activeTab === 'dashboard' || activeTab === 'products') {
        const res = await axios.get(`${API_BASE}/catalog/products`);
        setProducts(Array.isArray(res.data) ? res.data : []);
      }
      if (activeTab === 'users') {
        const res = await axios.get(`${API_BASE}/accounts/users`);
        setCustomers(Array.isArray(res.data) ? res.data : []);
      }
      if (activeTab === 'system') {
        try {
          const res = await axios.get('http://localhost:8761/eureka/apps', { headers: { 'Accept': 'application/json' } });
          const apps = res.data.applications.application.map(app => ({
            name: app.name, status: app.instance[0].status, ip: app.instance[0].ipAddr, port: app.instance[0].port.$
          }));
          setServices(apps);
        } catch {
          setServices([
            { name: 'PRODUCT-SERVICE', status: 'UP', ip: '127.0.0.1', port: 8810 },
            { name: 'ACCOUNT-SERVICE', status: 'UP', ip: '127.0.0.1', port: 8200 },
            { name: 'GATEWAY-SERVICE', status: 'UP', ip: '127.0.0.1', port: 8900 }
          ]);
        }
      }
    } catch (err) { console.error(err); }
  };

  const getFullImageUrl = (url) => {
    const placeholder = 'https://via.placeholder.com/800x450?text=Luxury+Collection';
    if (!url || url.includes('placeholder')) return placeholder;
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    return `${GATEWAY_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const handleImageToBase64 = (file, isBanner = false) => {
    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      if (isBanner) {
        setBannerUrl(base64String);
        localStorage.setItem('velvet_banner', base64String);
      } else {
        setFormData({ ...formData, imageUrl: base64String });
      }
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editProduct) {
        await axios.put(`${API_BASE}/catalog/admin/products`, { ...formData, id: editProduct.id });
      } else {
        await axios.post(`${API_BASE}/catalog/admin/products`, formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err) { alert('Backend Connectivity Error'); }
  };

  if (siteMode === 'auth') {
    return <Auth onLoginSuccess={(u) => { 
      setUser(u); 
      localStorage.setItem('velvet_user', JSON.stringify(u));
      setSiteMode('user'); 
    }} onBack={() => setSiteMode('user')} />;
  }

  // Removed full-page vnpay screens - now handled inside Storefront modal

  if (siteMode === 'user') {
    return <Storefront products={products} getFullImageUrl={getFullImageUrl} onSwitchToAdmin={() => setSiteMode('admin')} onLogin={() => setSiteMode('auth')} user={user} onLogout={() => { setUser(null); localStorage.removeItem('velvet_user'); }} bannerUrl={bannerUrl} vnpayResult={vnpayResult} onClearVnpayResult={() => setVnpayResult(null)} />;
  }

  return (
    <div className="flex min-h-screen bg-white font-sans text-[#212121]">
      {/* Sidebar - Minimalist Luxe Style */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col fixed h-full z-10">
        <div className="h-24 flex items-center px-8 font-semibold text-xl tracking-[4px] border-b border-gray-50 uppercase">
          VELVET <span className="font-light text-gray-400 ml-1">Admin</span>
        </div>
        <nav className="flex-1 py-8 overflow-y-auto">
          <p className="px-8 text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em] mb-6">Menu chính</p>
          <NavItem icon={<LayoutDashboard size={16} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<ShoppingBag size={16} />} label="Inventory" active={activeTab === 'products'} onClick={() => setActiveTab('products')} />
          <NavItem icon={<Users size={16} />} label="Customers" active={activeTab === 'users'} onClick={() => setActiveTab('users')} />
          <NavItem icon={<Settings size={16} />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
          <NavItem icon={<AlertCircle size={16} />} label="System" active={activeTab === 'system'} onClick={() => setActiveTab('system')} />

          <div className="mt-12 px-6">
            <button
              onClick={() => setSiteMode('user')}
              className="w-full py-3.5 bg-[#212121] text-white text-[10px] font-bold uppercase tracking-[2px] transition-all flex items-center justify-center gap-2 hover:bg-black"
            >
              <ArrowRight size={14} /> View Storefront
            </button>
          </div>
        </nav>
      </aside>

      <div className="ml-64 flex-1 flex flex-col">
        <header className="h-24 bg-white border-b border-gray-50 flex items-center px-12 justify-between sticky top-0 z-20">
          <div className="flex items-center gap-6 text-[10px] text-gray-400 font-bold uppercase tracking-[2.5px]">
            <Menu size={16} className="cursor-pointer text-[#212121]" />
            <span>Admin / {activeTab}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Authenticated: Master</span>
            <div className="w-8 h-8 bg-gray-100 flex items-center justify-center font-bold text-[10px]">AD</div>
          </div>
        </header>

        <main className="p-12">
          <div className="mb-12 flex justify-between items-end border-b border-gray-50 pb-8">
            <div>
              <h2 className="text-4xl font-light uppercase tracking-[-1px]">{activeTab}</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[2px] mt-2">Management system v5.0</p>
            </div>
          </div>

          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              <CStatCard label="PRODUCTS" value={products.length} />
              <CStatCard label="CLIENTS" value={customers.length} />
              <CStatCard label="SYSTEM NODES" value={services.length} />
              <CStatCard label="LOW STOCK" value={products.filter(p => p.availability < 5).length} />
            </div>
          )}

          {activeTab === 'products' && (
            <div className="bg-white border border-gray-100 overflow-hidden">
              <div className="px-8 py-5 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center">
                <span className="font-bold text-[10px] uppercase text-gray-400 tracking-[2px]">Master Inventory</span>
                <button onClick={() => { setEditProduct(null); setFormData({ productName: '', category: 'Modern', price: '', availability: '', discription: '', imageUrl: '' }); setShowModal(true); }} className="bg-black text-white px-6 py-2 text-[10px] font-bold uppercase tracking-widest">Add New</button>
              </div>
              <table className="w-full text-[13px] text-left">
                <thead className="bg-white border-b border-gray-100 text-[10px] uppercase font-bold text-gray-400 tracking-[2px]">
                  <tr>
                    <th className="p-6 w-24">Item</th>
                    <th className="p-6">Description</th>
                    <th className="p-6">Price</th>
                    <th className="p-6 text-right">Settings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50/30 transition-colors">
                      <td className="p-6"><img src={getFullImageUrl(p.imageUrl)} className="w-12 h-16 object-cover hover:opacity-80 transition-all border border-gray-100" /></td>
                      <td className="p-6 flex flex-col">
                        <span className="font-medium uppercase tracking-tight">{p.productName}</span>
                        <span className="text-[10px] text-gray-300 uppercase tracking-widest">{p.category}</span>
                      </td>
                      <td className="p-6 font-bold">₫{(p.price * 25000).toLocaleString('vi-VN')}</td>
                      <td className="p-6 text-right">
                        <div className="flex justify-end gap-4">
                          <button onClick={() => { setEditProduct(p); setFormData(p); setShowModal(true); }} className="text-black hover:opacity-50 transition-opacity uppercase text-[10px] font-bold">Edit</button>
                          <button onClick={async () => { if (confirm('Delete?')) { await axios.delete(`${API_BASE}/catalog/admin/products/${p.id}`); fetchData(); } }} className="text-red-500 hover:opacity-50 transition-opacity uppercase text-[10px] font-bold">Remove</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl bg-white border border-gray-100 p-12 space-y-12">
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-[3px]">Store Aesthetics</h3>
                <p className="text-[11px] text-gray-400 uppercase tracking-widest leading-loose">Upload a new hero banner for the home page. Ideal resolution: 1600x900px.</p>
              </div>

              <div className="space-y-6">
                <div className="aspect-[16/9] w-full bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center overflow-hidden">
                  {bannerUrl ? (
                    <img src={bannerUrl} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center space-y-2">
                      <ImageIcon size={32} className="mx-auto text-gray-200" />
                      <p className="text-[10px] text-gray-300 uppercase font-bold">No Banner Uploaded</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <input type="file" id="banner-upload" className="hidden" accept="image/*" onChange={(e) => {
                    if (e.target.files[0]) handleImageToBase64(e.target.files[0], true);
                  }} />
                  <label htmlFor="banner-upload" className="px-8 py-3.5 bg-black text-white text-[10px] font-bold uppercase tracking-[3px] cursor-pointer hover:opacity-80 transition-all">
                    {isUploading ? 'Uploading...' : 'Upload New Banner'}
                  </label>
                  {bannerUrl && (
                    <button onClick={() => { setBannerUrl(''); localStorage.removeItem('velvet_banner'); }} className="text-[10px] font-bold uppercase tracking-[2px] text-red-500 hover:underline">Remove</button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white border border-gray-100 overflow-hidden">
              <table className="w-full text-[13px] text-left">
                <thead className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold uppercase text-gray-400 tracking-[2px]"><tr><th className="p-6">Client Identity</th><th className="p-6 text-right">Privileges</th></tr></thead>
                <tbody className="divide-y divide-gray-50">
                  {customers.map((c, idx) => (
                    <tr key={c.id || idx} className="hover:bg-gray-50/50">
                      <td className="p-6 font-bold uppercase tracking-tight text-gray-600">{c.userName}</td>
                      <td className="p-6 text-right">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#212121] border border-gray-200 px-3 py-1">
                          {typeof c.role === 'string' ? c.role : (c.role?.roleName || 'USER')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map((s, i) => (
                <div key={i} className="bg-white p-8 border border-gray-100 flex justify-between items-center group hover:border-black transition-all">
                  <div><h4 className="font-bold uppercase tracking-[2px] text-xs mb-1">{s.name}</h4><p className="text-[10px] text-gray-300 uppercase tracking-[1px]">{s.ip}:{s.port}</p></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">{s.status}</span>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-white/95 z-[100] flex items-center justify-center p-8 backdrop-blur-sm">
          <div className="bg-white border border-gray-100 max-w-4xl w-full p-12 relative animate-in zoom-in duration-300">
            <X size={24} className="absolute right-8 top-8 cursor-pointer hover:opacity-50" onClick={() => setShowModal(false)} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
              <div>
                <h3 className="text-3xl font-light uppercase tracking-[-1px] mb-8">{editProduct ? 'Update Product' : 'Create New'}</h3>
                {formData.imageUrl && <img src={getFullImageUrl(formData.imageUrl)} className="w-full h-[300px] object-cover border border-gray-50 mb-4" />}
              </div>
              <form onSubmit={handleSaveProduct} className="space-y-8 pt-12">
                <div className="space-y-8">
                  <input className="w-full border-b border-gray-200 py-2 outline-none focus:border-black text-[11px] uppercase" value={formData.productName} onChange={e => setFormData({ ...formData, productName: e.target.value })} placeholder="PRODUCT NAME..." required />
                  <div className="grid grid-cols-2 gap-8">
                    <input type="number" className="w-full border-b border-gray-200 py-2 outline-none focus:border-black text-[11px] uppercase" placeholder="PRICE (USD)" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                    <input type="number" className="w-full border-b border-gray-200 py-2 outline-none focus:border-black text-[11px] uppercase" placeholder="IN STOCK" value={formData.availability} onChange={e => setFormData({ ...formData, availability: e.target.value })} required />
                  </div>
                  <div className="mt-4">
                    <input type="file" id="prod-upload" className="hidden" accept="image/*" onChange={e => { if (e.target.files[0]) handleImageToBase64(e.target.files[0]); }} />
                    <label htmlFor="prod-upload" className="inline-block border border-black px-8 py-3 text-[10px] font-bold uppercase tracking-[2px] cursor-pointer hover:bg-black hover:text-white transition-all">UPLOAD IMAGE</label>
                  </div>
                </div>
                <button type="submit" disabled={isUploading} className="w-full py-4 text-white bg-black font-bold uppercase text-[10px] tracking-[3px] transition-all hover:opacity-80 disabled:bg-gray-200">SAVE TO DATABASE</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }) => (
  <div onClick={onClick} className={`flex items-center gap-6 px-8 py-4 cursor-pointer transition-all border-l-2 ${active ? 'border-black text-black font-bold' : 'border-transparent text-gray-300 hover:text-gray-600'}`}>
    {icon} <span className="text-[11px] uppercase tracking-[2px]">{label}</span>
  </div>
);

const CStatCard = ({ label, value }) => (
  <div className="p-8 border border-gray-100 flex flex-col justify-between h-40 group hover:border-black transition-all">
    <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[2px]">{label}</p>
    <div className="text-5xl font-light tracking-[-2px]">{value}</div>
  </div>
);

export default App;
