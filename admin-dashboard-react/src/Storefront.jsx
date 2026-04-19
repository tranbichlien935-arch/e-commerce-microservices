import React, { useState } from 'react';
import {
  ShoppingCart, Search, X, Plus, Minus, CreditCard, CheckCircle, Star
} from 'lucide-react';

const Storefront = ({ products, getFullImageUrl, onSwitchToAdmin, onLogin, user, onLogout, bannerUrl, vnpayResult, onClearVnpayResult }) => {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('velvet_cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  React.useEffect(() => {
    localStorage.setItem('velvet_cart', JSON.stringify(cart));
  }, [cart]);
  const [showCart, setShowCart] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(0);
  const [payMethod, setPayMethod] = useState('COD');
  const [cardInfo, setCardInfo] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [vnpayLoading, setVnpayLoading] = useState(false);

  // Khi VNPAY redirect về, tự động mở modal kết quả
  React.useEffect(() => {
    if (vnpayResult === 'success') setCheckoutStep(3);
    else if (vnpayResult === 'cancelled') setCheckoutStep(5);
    else if (vnpayResult === 'failed') setCheckoutStep(4);
  }, [vnpayResult]);

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
    setShowCart(true);
  };

  const removeFromCart = (id) => setCart(cart.filter(item => item.id !== id));
  const updateQty = (id, delta) => {
    setCart(cart.map(item => (item.id === id) ? { ...item, qty: Math.max(1, item.qty + delta) } : item));
  };

  const handlePlaceOrder = async () => {
    if (payMethod === 'CARD') {
      if (!cardInfo.number || !cardInfo.expiry || !cardInfo.cvv) {
        alert('Vui lòng điền đầy đủ thông tin thẻ ngân hàng');
        return;
      }
    }
    if (payMethod === 'VNPAY') {
      setVnpayLoading(true);
      try {
        const total = cart.reduce((a, b) => a + (b.price * 25000 * b.qty), 0);
        const orderId = 'ORD' + Date.now();
        const res = await fetch(
          `http://localhost:8900/api/vnpay/create-payment?amount=${Math.round(total)}&orderId=${orderId}&orderInfo=Thanh+toan+don+hang+${orderId}`,
          { method: 'POST' }
        );
        const data = await res.json();
        if (data.paymentUrl) {
          window.location.href = data.paymentUrl;
        } else {
          setCheckoutStep(4);
        }
      } catch (err) {
        setCheckoutStep(4);
      } finally {
        setVnpayLoading(false);
      }
      return;
    }
    if (payMethod === 'MOMO') {
      setVnpayLoading(true); // Using the same loading state for simplicity
      try {
        const total = cart.reduce((a, b) => a + (b.price * 25000 * b.qty), 0);
        const orderId = 'ORD-' + Date.now();
        const res = await fetch('http://localhost:8820/payment/momo/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: total,
            orderId: orderId,
            orderInfo: `Thanh toán đơn hàng ${orderId}`
          })
        });
        const payUrl = await res.text();
        if (payUrl && payUrl.startsWith('http')) {
          window.location.href = payUrl;
        } else {
          alert('Lỗi tạo thanh toán MoMo: ' + payUrl);
          setCheckoutStep(4);
        }
      } catch (err) {
        console.error(err);
        setCheckoutStep(4);
      } finally {
        setVnpayLoading(false);
      }
      return;
    }
    setCheckoutStep(2);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-[#212121]">
      {/* High-End Header */}
      <nav className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-10">
            <h1 className="text-xl font-semibold tracking-[4px] uppercase">
              VELVET <span className="font-light text-gray-400">LONDON</span>
            </h1>
            <div className="hidden md:flex gap-6 text-[10px] font-bold uppercase tracking-[2px]">
              <a href="#" className="hover:opacity-50 transition-opacity">New Arrivals</a>
              <a href="#" className="hover:opacity-50 transition-opacity">Shoes</a>
              <a href="#" className="hover:opacity-50 transition-opacity">Collections</a>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative group cursor-pointer" onClick={() => setShowCart(true)}>
              <ShoppingCart size={18} />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-black text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold">
                  {cart.reduce((a, b) => a + b.qty, 0)}
                </span>
              )}
            </div>
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-bold uppercase tracking-widest">{user.userName}</span>
                <button onClick={onLogout} className="text-[9px] text-gray-400 font-bold uppercase hover:text-black">Logout</button>
              </div>
            ) : (
              <button onClick={onLogin} className="text-[10px] font-bold uppercase tracking-widest border-b border-transparent hover:border-black pb-0.5">Sign In</button>
            )}
            <button onClick={onSwitchToAdmin} className="text-[10px] font-bold uppercase tracking-widest border-b border-black pb-0.5">Admin</button>
          </div>
        </div>
      </nav>

      {/* Minimalist Compact Banner */}
      <div className="bg-white py-8 px-4 border-b border-gray-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-16">
          <div className="space-y-6 text-center md:text-left flex-1">
            <h2 className="text-6xl font-light uppercase tracking-[-3px] leading-[0.9] mb-4">THE NEW <br /><span className="font-semibold">COLLECTION</span></h2>
            <p className="text-gray-400 max-w-sm text-[10px] font-bold leading-relaxed uppercase tracking-[2px]">Crafted with precision. Designed for excellence. Discover the SS26 footwear range.</p>
            <button className="jimmy-choo-btn px-10 py-3.5 mt-2">Explore Collection</button>
          </div>
          <div className="flex-1 w-full aspect-[16/9] bg-white overflow-hidden shadow-xl flex items-center justify-center">
            <img
              src={bannerUrl || "https://via.placeholder.com/800x450?text=Luxury+Collection"}
              className="w-full h-full object-contain"
              alt="Luxury Banner"
            />
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto py-16 px-4">
        <div className="flex justify-between items-center mb-12 border-b border-gray-100 pb-4">
          <h3 className="text-xs font-bold uppercase tracking-[3px]">
            Catalogue
          </h3>
          <span className="text-[10px] text-gray-400 uppercase tracking-widest">{products.length} products available</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
          {products.map(p => (
            <div key={p.id} className="jimmy-choo-card flex flex-col group">
              <div className="aspect-[3/4] bg-white relative overflow-hidden mb-6">
                <img src={getFullImageUrl(p.imageUrl)} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-all duration-300"></div>
              </div>
              <div className="flex-1 flex flex-col items-center text-center">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-[2px] mb-2">{p.category}</span>
                <h4 className="text-sm font-medium uppercase tracking-[1px] mb-2">{p.productName}</h4>
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star
                      key={i}
                      size={10}
                      fill={i <= 4 ? "#212121" : "none"}
                      className={i <= 4 ? "text-[#212121]" : "text-gray-200"}
                    />
                  ))}
                </div>
                <div className="text-sm font-bold tracking-widest mb-6">₫{(p.price * 25000).toLocaleString('vi-VN')}</div>
                <button
                  onClick={() => addToCart(p)}
                  className="w-full border border-black py-3 text-[10px] font-bold uppercase tracking-[2px] hover:bg-black hover:text-white transition-all"
                >Add to Bag</button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Modern Cart Sidebar */}
      {showCart && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowCart(false)}></div>
          <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="px-8 py-8 border-b flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-[3px]">Shopping Bag</h3>
              <X size={18} className="cursor-pointer hover:opacity-50 transition-all" onClick={() => setShowCart(false)} />
            </div>
            <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
              {cart.map(item => (
                <div key={item.id} className="flex gap-6 pb-8 border-b border-gray-50 last:border-0 relative">
                  <img src={getFullImageUrl(item.imageUrl)} className="w-24 h-32 object-cover" />
                  <div className="flex-1">
                    <h5 className="text-[11px] font-bold uppercase tracking-[1px] mb-1">{item.productName}</h5>
                    <p className="text-xs font-medium mb-4">₫{(item.price * 25000 * item.qty).toLocaleString('vi-VN')}</p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-gray-200">
                        <button onClick={() => updateQty(item.id, -1)} className="px-3 py-1 text-xs hover:bg-gray-50">-</button>
                        <span className="px-2 text-[10px] border-x border-gray-200 min-w-[30px] text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, 1)} className="px-3 py-1 text-xs hover:bg-gray-50">+</button>
                      </div>
                      <button onClick={() => removeFromCart(item.id)} className="text-[10px] font-bold uppercase tracking-tighter border-b border-transparent hover:border-black py-0.5">Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-8 border-t bg-gray-50/50">
              <div className="flex justify-between items-center mb-8">
                <span className="text-[11px] font-bold uppercase tracking-[2px]">Subtotal</span>
                <span className="text-lg font-bold">₫{(cart.reduce((a, b) => a + (b.price * 25000 * b.qty), 0)).toLocaleString('vi-VN')}</span>
              </div>
              <button onClick={() => setCheckoutStep(1)} className="jimmy-choo-btn w-full">Checkout</button>
            </div>
          </aside>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutStep > 0 && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={() => setCheckoutStep(0)}></div>
          <div className="relative bg-white p-12 w-full max-w-lg shadow-2xl animate-in zoom-in duration-300">
            {checkoutStep === 1 ? (
              <div className="space-y-8">
                <div className="w-12 h-12 bg-[#212121] text-white flex items-center justify-center mx-auto"><CreditCard size={20} /></div>
                <div className="space-y-6 text-center">
                  <h3 className="text-xs font-bold uppercase tracking-[3px]">Select Payment Method</h3>

                  <div className="flex flex-col gap-4 text-left">
                    <label className={`flex items-center gap-4 p-4 border cursor-pointer transition-all ${payMethod === 'COD' ? 'border-black bg-gray-50' : 'border-gray-100'}`} onClick={() => setPayMethod('COD')}>
                      <input type="radio" checked={payMethod === 'COD'} readOnly className="accent-black" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest">COD - Thanh toán khi nhận hàng</p>
                        <p className="text-[9px] text-gray-400">Thanh toán bằng tiền mặt khi giao hàng tận nơi.</p>
                      </div>
                    </label>

                    <label className={`flex items-center gap-4 p-4 border cursor-pointer transition-all ${payMethod === 'CARD' ? 'border-black bg-gray-50' : 'border-gray-100'}`} onClick={() => setPayMethod('CARD')}>
                      <input type="radio" checked={payMethod === 'CARD'} readOnly className="accent-black" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest">Bank Card - Thẻ ngân hàng</p>
                        <p className="text-[9px] text-gray-400">Thanh toán qua cổng ATM / Visa / Mastercard.</p>
                      </div>
                    </label>

                    <label className={`flex items-center gap-4 p-4 border cursor-pointer transition-all ${payMethod === 'VNPAY' ? 'border-black bg-gray-50' : 'border-gray-100'}`} onClick={() => setPayMethod('VNPAY')}>
                      <input type="radio" checked={payMethod === 'VNPAY'} readOnly className="accent-black" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest">VNPAY - Ví điện tử</p>
                        <p className="text-[9px] text-gray-400">Thanh toán qua cổng VNPAY (ATM, QR, Ví VNPAY).</p>
                      </div>
                    </label>

                    <label className={`flex items-center gap-4 p-4 border cursor-pointer transition-all ${payMethod === 'MOMO' ? 'border-black bg-gray-50' : 'border-gray-100'}`} onClick={() => setPayMethod('MOMO')}>
                      <input type="radio" checked={payMethod === 'MOMO'} readOnly className="accent-black" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest">MOMO - Ví điện tử</p>
                        <p className="text-[9px] text-gray-400">Thanh toán qua ví MoMo.</p>
                      </div>
                    </label>

                    {/* Credit Card Inputs - Show only if CARD selected */}
                    {payMethod === 'CARD' && (
                      <div className="mt-4 p-6 border-t border-gray-100 space-y-4 animate-in fade-in slide-in-from-top-2">
                        <input
                          type="text"
                          placeholder="CARD NUMBER"
                          className="w-full border-b border-gray-200 py-3 text-[11px] outline-none focus:border-black"
                          value={cardInfo.number}
                          onChange={(e) => setCardInfo({ ...cardInfo, number: e.target.value })}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <input
                            type="text"
                            placeholder="EXPIRY (MM/YY)"
                            className="w-full border-b border-gray-200 py-3 text-[11px] outline-none focus:border-black"
                            value={cardInfo.expiry}
                            onChange={(e) => setCardInfo({ ...cardInfo, expiry: e.target.value })}
                          />
                          <input
                            type="text"
                            placeholder="CVV"
                            className="w-full border-b border-gray-200 py-3 text-[11px] outline-none focus:border-black"
                            value={cardInfo.cvv}
                            onChange={(e) => setCardInfo({ ...cardInfo, cvv: e.target.value })}
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="CARDHOLDER NAME"
                          className="w-full border-b border-gray-200 py-3 text-[11px] outline-none focus:border-black uppercase"
                          value={cardInfo.name}
                          onChange={(e) => setCardInfo({ ...cardInfo, name: e.target.value })}
                        />
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-gray-400 uppercase tracking-widest leading-loose">Items will be dispatched within 48 hours.</p>
                </div>
                <button onClick={handlePlaceOrder} disabled={vnpayLoading} className="jimmy-choo-btn w-full">
                  {vnpayLoading ? 'Đang chuyển hướng...' : 'Confirm & Pay'}
                </button>
              </div>
            ) : checkoutStep === 2 ? (
              <div className="space-y-8">
                <CheckCircle className="mx-auto text-black" size={48} strokeWidth={1} />
                <div className="space-y-2 text-center">
                  <h3 className="text-xs font-bold uppercase tracking-[3px]">Transaction Successful</h3>
                  <p className="text-[11px] text-gray-400 uppercase tracking-widest">Order Ref: CJ-{Math.floor(Math.random() * 1000000)}</p>
                  <p className="text-[10px] text-green-600 font-bold uppercase mt-2">Method: {payMethod === 'COD' ? 'Cash on Delivery' : 'Bank Transfer'}</p>
                </div>
                <button onClick={() => { setCart([]); setCheckoutStep(0); setShowCart(false); }} className="jimmy-choo-btn w-full">Return home</button>
              </div>
            ) : checkoutStep === 3 ? (
              <div className="space-y-8">
                <CheckCircle className="mx-auto text-green-500" size={48} strokeWidth={1} />
                <div className="space-y-2 text-center">
                  <h3 className="text-xs font-bold uppercase tracking-[3px]">Thanh toán VNPAY thành công</h3>
                  <p className="text-[11px] text-gray-400 uppercase tracking-widest">Order Ref: VNP-{Math.floor(Math.random() * 1000000)}</p>
                  <p className="text-[10px] text-green-600 font-bold uppercase mt-2">Phương thức: VNPAY</p>
                </div>
                <button onClick={() => { setCart([]); setCheckoutStep(0); setShowCart(false); onClearVnpayResult?.(); }} className="jimmy-choo-btn w-full">Return home</button>
              </div>
            ) : checkoutStep === 4 ? (
              <div className="space-y-8">
                <div className="w-12 h-12 bg-red-500 text-white flex items-center justify-center mx-auto rounded-full text-2xl font-bold">✕</div>
                <div className="space-y-2 text-center">
                  <h3 className="text-xs font-bold uppercase tracking-[3px] text-red-500">Thanh toán thất bại</h3>
                  <p className="text-[11px] text-gray-400 uppercase tracking-widest">Giao dịch không thành công</p>
                  <p className="text-[10px] text-red-400 font-bold uppercase mt-2">Vui lòng thử lại hoặc chọn phương thức khác</p>
                </div>
                <div className="flex flex-col gap-3">
                  <button onClick={() => { onClearVnpayResult?.(); setCheckoutStep(1); }} className="jimmy-choo-btn w-full">Thử lại</button>
                  <button onClick={() => { onClearVnpayResult?.(); setCheckoutStep(0); }} className="w-full py-4 border border-black text-black text-[10px] font-bold uppercase tracking-[3px] hover:bg-gray-50 transition-all">Quay lại trang chủ</button>
                </div>
              </div>
            ) : checkoutStep === 5 ? (
              <div className="space-y-8">
                <div className="w-12 h-12 border-2 border-yellow-400 flex items-center justify-center mx-auto rounded-full">
                  <svg className="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  </svg>
                </div>
                <div className="space-y-2 text-center">
                  <p className="text-[9px] font-bold uppercase tracking-[3px] text-yellow-500">Hủy giao dịch</p>
                  <h3 className="text-xs font-bold uppercase tracking-[2px]">Giao dịch đã được hủy</h3>
                  <p className="text-[11px] text-gray-400 uppercase tracking-widest">Giỏ hàng của bạn vẫn được giữ nguyên</p>
                </div>
                <div className="flex flex-col gap-3">
                  <button onClick={() => { onClearVnpayResult?.(); setCheckoutStep(0); setShowCart(true); }} className="jimmy-choo-btn w-full">QUAY LẠI GIỎ HÀNG</button>
                  <button onClick={() => { onClearVnpayResult?.(); setCheckoutStep(0); setShowCart(false); }} className="w-full py-4 border border-black text-black text-[10px] font-bold uppercase tracking-[3px] hover:bg-gray-50 transition-all">Quay lại trang chủ</button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      <footer className="bg-white border-t border-gray-100 py-24 mt-24">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center gap-8">
          <h2 className="text-xl font-semibold tracking-[6px] uppercase">VELVET</h2>
          <div className="flex gap-12 text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
            <a href="#" className="hover:text-black transition-colors">Contact</a>
            <a href="#" className="hover:text-black transition-colors">Shipping</a>
            <a href="#" className="hover:text-black transition-colors">Returns</a>
          </div>
          <p className="text-[9px] text-gray-300 uppercase tracking-[2px] mt-12">&copy; 2026 VELVET LONDON. ALL RIGHTS RESERVED.</p>
        </div>
      </footer>
    </div>
  );
};

export default Storefront;
