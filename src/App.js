import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { ShoppingCart, Search, User, LogOut, Upload, Lock, Check, X, Menu, Home, Package, Download, CreditCard, Eye, TrendingUp, Zap, Star, Sparkles, Rocket, Crown } from 'lucide-react';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [view, setView] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [showAuth, setShowAuth] = useState(false);
  const [notification, setNotification] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [productTitle, setProductTitle] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productCategory, setProductCategory] = useState('Design');
  const [productDescription, setProductDescription] = useState('');
  const [productFile, setProductFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    checkUser();
    loadProducts();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setCurrentUser(session?.user || null);
    setLoading(false);
  };

  const loadProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error loading products:', error);
    } else {
      setProducts(data || []);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAuth = async () => {
    if (!authEmail || !authPassword) {
      showNotification('Please fill all fields', 'error');
      return;
    }

    try {
      if (authMode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: authPassword,
        });

        if (error) throw error;
        setCurrentUser(data.user);
        setShowAuth(false);
        setAuthEmail('');
        setAuthPassword('');
        showNotification('Welcome back! 🚀');
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword,
        });

        if (error) throw error;
        showNotification('Account created! Check your email ✨');
        setAuthMode('login');
      }
    } catch (error) {
      showNotification(error.message, 'error');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setCart([]);
    setView('home');
    showNotification('See you later! 👋');
  };

  const addToCart = async (product) => {
    if (!currentUser) {
      setShowAuth(true);
      showNotification('Please login to continue', 'error');
      return;
    }

    const { data: purchases } = await supabase
      .from('purchases')
      .select('*')
      .eq('user_id', currentUser.id)
      .eq('product_id', product.id);

    if (purchases && purchases.length > 0) {
      showNotification('You already own this! 🎉', 'error');
      return;
    }

    if (product.seller_id === currentUser.id) {
      showNotification('Cannot buy your own product', 'error');
      return;
    }

    if (!cart.find(item => item.id === product.id)) {
      setCart([...cart, product]);
      showNotification('Added to cart! 🛒');
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
    showNotification('Removed from cart');
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    try {
      const purchases = cart.map(item => ({
        user_id: currentUser.id,
        product_id: item.id,
        price_paid: item.price
      }));

      const { error: purchaseError } = await supabase
        .from('purchases')
        .insert(purchases);

      if (purchaseError) throw purchaseError;

      for (const item of cart) {
        await supabase.rpc('increment_product_sales', { product_uuid: item.id });
      }

      await loadProducts();
      setCart([]);
      setView('purchases');
      showNotification('Purchase successful! 🎉');
    } catch (error) {
      showNotification(error.message, 'error');
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setProductFile(file);
  };

  const handlePublishProduct = async () => {
    if (!currentUser) return;

    if (!productTitle || !productPrice || !productDescription || !productFile) {
      showNotification('Please fill all fields', 'error');
      return;
    }

    const price = parseFloat(productPrice);
    if (isNaN(price) || price <= 0) {
      showNotification('Invalid price', 'error');
      return;
    }

    setUploading(true);

    try {
      const fileExt = productFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${currentUser.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('product-files')
        .upload(filePath, productFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('product-files')
        .getPublicUrl(filePath);

      const { error: insertError } = await supabase
        .from('products')
        .insert([{
          title: productTitle,
          description: productDescription,
          price: price,
          category: productCategory,
          file_url: publicUrl,
          image_url: 'https://images.unsplash.com/photo-1618761714954-0b8cd0026356?w=400',
          seller_id: currentUser.id,
          seller_email: currentUser.email
        }]);

      if (insertError) throw insertError;

      await loadProducts();
      setProductTitle('');
      setProductPrice('');
      setProductCategory('Design');
      setProductDescription('');
      setProductFile(null);
      setView('myproducts');
      showNotification('Product published! 🚀');
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const filteredProducts = products.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const [purchasedProducts, setPurchasedProducts] = useState([]);
  const [myProducts, setMyProducts] = useState([]);

  useEffect(() => {
    if (currentUser) {
      loadUserData();
    }
  }, [currentUser, products]);

  const loadUserData = async () => {
    const { data: purchases } = await supabase
      .from('purchases')
      .select('product_id')
      .eq('user_id', currentUser.id);

    if (purchases) {
      const purchasedIds = purchases.map(p => p.product_id);
      setPurchasedProducts(products.filter(p => purchasedIds.includes(p.id)));
    }

    setMyProducts(products.filter(p => p.seller_id === currentUser?.id));
  };

  const totalRevenue = myProducts.reduce((sum, p) => sum + (p.price * (p.sales || 0)), 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-purple-500 border-t-transparent mx-auto mb-4"></div>
            <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-purple-400" size={24} />
          </div>
          <p className="text-purple-300 font-medium">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Animated background effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -inset-[10px] opacity-50">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
      </div>

      {notification && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-xl border flex items-center gap-3 animate-slide-in ${
          notification.type === 'error' 
            ? 'bg-red-500/90 border-red-400' 
            : 'bg-emerald-500/90 border-emerald-400'
        } text-white`}>
          {notification.type === 'error' ? <X size={20} /> : <Check size={20} />}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      <header className="backdrop-blur-2xl bg-slate-900/50 border-b border-purple-500/20 sticky top-0 z-40 shadow-lg shadow-purple-900/20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden text-purple-300 hover:text-purple-100 transition">
                <Menu size={24} />
              </button>
              <h1 
                className="text-3xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent cursor-pointer flex items-center gap-2 hover:scale-105 transition-transform" 
                onClick={() => setView('home')}
              >
                <Zap className="text-purple-400" size={32} />
                DigiMarket
              </h1>
            </div>

            <div className="hidden lg:flex items-center gap-6">
              <button onClick={() => setView('home')} className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition font-medium group">
                <Home size={20} className="group-hover:rotate-12 transition-transform" />
                Marketplace
              </button>
              {currentUser && (
                <>
                  <button onClick={() => setView('upload')} className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition font-medium group">
                    <Upload size={20} className="group-hover:-translate-y-1 transition-transform" />
                    Publish
                  </button>
                  <button onClick={() => setView('myproducts')} className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition font-medium group">
                    <Package size={20} className="group-hover:scale-110 transition-transform" />
                    My Products
                  </button>
                  <button onClick={() => setView('purchases')} className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition font-medium group">
                    <Download size={20} className="group-hover:translate-y-1 transition-transform" />
                    Purchases
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              {currentUser ? (
                <>
                  <button onClick={() => setView('cart')} className="relative p-3 hover:bg-purple-500/20 rounded-xl transition group">
                    <ShoppingCart size={22} className="text-purple-300 group-hover:scale-110 transition-transform" />
                    {cart.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold shadow-lg animate-bounce">
                        {cart.length}
                      </span>
                    )}
                  </button>
                  <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-400/30 backdrop-blur-sm">
                    <Crown size={16} className="text-yellow-400" />
                    <span className="text-sm font-medium text-purple-100">{currentUser.email.split('@')[0]}</span>
                  </div>
                  <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl hover:shadow-lg hover:shadow-red-500/50 transition font-medium">
                    <LogOut size={18} />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </>
              ) : (
                <button onClick={() => setShowAuth(true)} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition font-bold group">
                  <User size={20} className="group-hover:rotate-12 transition-transform" />
                  Login
                </button>
              )}
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 space-y-2 border-t border-purple-500/20 pt-4">
              <button onClick={() => { setView('home'); setMobileMenuOpen(false); }} className="w-full text-left px-4 py-3 hover:bg-purple-500/20 rounded-xl flex items-center gap-3 text-purple-300 hover:text-purple-100 transition">
                <Home size={20} /> Marketplace
              </button>
              {currentUser && (
                <>
                  <button onClick={() => { setView('upload'); setMobileMenuOpen(false); }} className="w-full text-left px-4 py-3 hover:bg-purple-500/20 rounded-xl flex items-center gap-3 text-purple-300 hover:text-purple-100 transition">
                    <Upload size={20} /> Publish
                  </button>
                  <button onClick={() => { setView('myproducts'); setMobileMenuOpen(false); }} className="w-full text-left px-4 py-3 hover:bg-purple-500/20 rounded-xl flex items-center gap-3 text-purple-300 hover:text-purple-100 transition">
                    <Package size={20} /> My Products
                  </button>
                  <button onClick={() => { setView('purchases'); setMobileMenuOpen(false); }} className="w-full text-left px-4 py-3 hover:bg-purple-500/20 rounded-xl flex items-center gap-3 text-purple-300 hover:text-purple-100 transition">
                    <Download size={20} /> Purchases
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {showAuth && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 max-w-md w-full shadow-2xl border border-purple-500/30 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-2">
                <Sparkles size={28} />
                {authMode === 'login' ? 'Welcome Back' : 'Join Us'}
              </h2>
              <button onClick={() => setShowAuth(false)} className="p-2 hover:bg-purple-500/20 rounded-xl transition">
                <X size={24} className="text-purple-300" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-purple-300">Email</label>
                <input 
                  type="email" 
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/30 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-white placeholder-slate-400 transition" 
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-purple-300">Password</label>
                <input 
                  type="password" 
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/30 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-white placeholder-slate-400 transition" 
                  placeholder="••••••••"
                />
              </div>
              <button onClick={handleAuth} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 py-4 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 font-bold transition text-lg flex items-center justify-center gap-2 group">
                <Rocket className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={20} />
                {authMode === 'login' ? 'Launch' : 'Create Account'}
              </button>
            </div>

            <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="w-full mt-4 text-purple-400 hover:text-purple-300 hover:underline transition">
              {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Login'}
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-12 relative z-10">
        {view === 'home' && (
          <>
            <div className="mb-12 text-center">
              <h2 className="text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                Digital Product Marketplace
              </h2>
              <p className="text-xl text-purple-300 mb-8">The future of digital commerce is here ✨</p>
              
              {!currentUser && (
                <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-2xl p-6 mb-8 max-w-2xl mx-auto backdrop-blur-xl">
                  <p className="text-purple-200 font-medium flex items-center justify-center gap-2">
                    <Star className="text-yellow-400" size={20} />
                    Create an account to start your digital journey
                  </p>
                </div>
              )}

              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-purple-400" size={22} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-slate-800/50 border-2 border-purple-500/30 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-white placeholder-purple-400/50 backdrop-blur-xl transition text-lg"
                />
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <Package size={80} className="mx-auto text-purple-500/30 mb-4" />
                <p className="text-purple-300 text-xl">No products yet. Be the first to publish!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <div key={product.id} className="group bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-2xl shadow-2xl overflow-hidden hover:shadow-purple-500/20 border border-purple-500/20 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-purple-500/50">
                    <div className="relative overflow-hidden">
                      <img src={product.image_url} alt={product.title} className="w-full h-52 object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-60"></div>
                      <div className="absolute top-4 right-4 bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                        <TrendingUp size={14} />
                        {product.sales || 0}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-bold text-xl flex-1 text-purple-100 group-hover:text-purple-300 transition">{product.title}</h3>
                        <span className="text-pink-400 font-black text-2xl ml-3">${product.price}</span>
                      </div>
                      <p className="text-purple-300/70 text-sm mb-4 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between mb-4">
                        <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-xs font-semibold border border-purple-500/30">{product.category}</span>
                      </div>
                      <div className="flex gap-2">
                        {purchasedProducts.some(p => p.id === product.id) ? (
                          <button className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg">
                            <Check size={18} />
                            Owned
                          </button>
                        ) : product.seller_id === currentUser?.id ? (
                          <button className="flex-1 px-4 py-3 bg-slate-700/50 text-purple-300 rounded-xl font-medium flex items-center justify-center gap-2 border border-purple-500/30">
                            <Eye size={18} />
                            Your Product
                          </button>
                        ) : (
                          <button
                            onClick={() => addToCart(product)}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 font-bold flex items-center justify-center gap-2 transition group"
                          >
                            <ShoppingCart size={18} className="group-hover:scale-110 transition-transform" />
                            Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {view === 'cart' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-black mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-3">
              <ShoppingCart size={40} className="text-purple-400" />
              Shopping Cart
            </h2>
            {cart.length === 0 ? (
              <div className="text-center py-20 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-3xl border border-purple-500/20 backdrop-blur-xl">
                <ShoppingCart size={80} className="mx-auto text-purple-500/30 mb-4" />
                <p className="text-purple-300 text-xl mb-6">Your cart is empty</p>
                <button onClick={() => setView('home')} className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 font-bold transition">
                  Browse Products
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-8">
                  {cart.map(item => (
                    <div key={item.id} className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-2xl border border-purple-500/20 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center gap-6 hover:border-purple-500/50 transition group">
                      <img src={item.image_url} alt={item.title} className="w-32 h-32 object-cover rounded-xl group-hover:scale-105 transition-transform" />
                      <div className="flex-1">
                        <h3 className="font-bold text-xl mb-2 text-purple-100">{item.title}</h3>
                        <p className="text-sm text-purple-300/70 mb-2">{item.category}</p>
                        <p className="text-xs text-purple-400/50">Seller: {item.seller_email}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-black text-3xl text-pink-400">${item.price}</span>
                        <button onClick={() => removeFromCart(item.id)} className="p-3 hover:bg-red-500/20 rounded-xl text-red-400 hover:text-red-300 transition">
                          <X size={22} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-8 rounded-3xl border border-purple-500/30 backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <p className="text-purple-300 mb-2 text-lg">Total Amount</p>
                      <span className="text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                        ${cart.reduce((sum, item) => sum + item.price, 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right text-sm text-purple-400">
                      <p className="font-medium">{cart.length} item{cart.length > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <button onClick={handleCheckout} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 py-5 rounded-2xl hover:shadow-2xl hover:shadow-purple-500/50 font-black text-xl flex items-center justify-center gap-3 transition group">
                    <CreditCard size={28} className="group-hover:scale-110 transition-transform" />
                    Complete Purchase
                  </button>
                  <p className="text-center text-sm text-purple-400 mt-4 flex items-center justify-center gap-2">
                    <Lock size={16} /> Secure checkout powered by Supabase
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {view === 'upload' && (
          <div className="max-w-3xl mx-auto">
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-8 rounded-3xl border border-purple-500/30 backdrop-blur-xl shadow-2xl">
              <h2 className="text-4xl font-black mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-3">
                <Rocket size={40} className="text-purple-400" />
                Publish Your Product
              </h2>
              <p className="text-purple-300 mb-8">Share your digital creations with the world ✨</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold mb-3 text-purple-300 flex items-center gap-2">
                    <Sparkles size={16} />
                    Product Title *
                  </label>
                  <input 
                    type="text" 
                    value={productTitle}
                    onChange={(e) => setProductTitle(e.target.value)}
                    placeholder="e.g., Premium Photoshop Actions Pack"
                    className="w-full px-5 py-4 bg-slate-700/50 border-2 border-purple-500/30 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-white placeholder-purple-400/50 transition" 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold mb-3 text-purple-300 flex items-center gap-2">
                    <TrendingUp size={16} />
                    Price (USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-5 top-1/2 transform -translate-y-1/2 text-purple-400 font-bold text-lg">$</span>
                    <input 
                      type="number" 
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      step="0.01" 
                      min="0"
                      placeholder="29.99"
                      className="w-full pl-10 pr-5 py-4 bg-slate-700/50 border-2 border-purple-500/30 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-white placeholder-purple-400/50 transition" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-3 text-purple-300 flex items-center gap-2">
                    <Package size={16} />
                    Category *
                  </label>
                  <select 
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    className="w-full px-5 py-4 bg-slate-700/50 border-2 border-purple-500/30 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-white transition"
                  >
                    <option value="Design">🎨 Design</option>
                    <option value="Education">📚 Education</option>
                    <option value="Media">🎬 Media</option>
                    <option value="Software">💻 Software</option>
                    <option value="Templates">📄 Templates</option>
                    <option value="eBooks">📖 eBooks</option>
                    <option value="Music">🎵 Music</option>
                    <option value="Other">✨ Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-3 text-purple-300 flex items-center gap-2">
                    <Star size={16} />
                    Description *
                  </label>
                  <textarea 
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                    rows="4" 
                    placeholder="Describe your product, what's included, features, etc."
                    className="w-full px-5 py-4 bg-slate-700/50 border-2 border-purple-500/30 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-white placeholder-purple-400/50 transition resize-none"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-3 text-purple-300 flex items-center gap-2">
                    <Upload size={16} />
                    Upload File *
                  </label>
                  <div className="relative">
                    <input 
                      type="file" 
                      onChange={handleFileUpload}
                      className="w-full px-5 py-4 bg-slate-700/50 border-2 border-purple-500/30 rounded-xl file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gradient-to-r file:from-purple-500 file:to-pink-500 file:text-white file:font-bold hover:file:shadow-lg cursor-pointer text-purple-300 transition" 
                    />
                  </div>
                  <p className="text-xs text-purple-400/70 mt-2 flex items-center gap-1">
                    <Lock size={12} />
                    Secure file storage (max 50MB)
                  </p>
                  {productFile && (
                    <p className="text-sm text-emerald-400 mt-3 font-medium flex items-center gap-2">
                      <Check size={16} />
                      Selected: {productFile.name}
                    </p>
                  )}
                </div>

                <button 
                  onClick={handlePublishProduct} 
                  disabled={uploading}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 py-5 rounded-2xl hover:shadow-2xl hover:shadow-purple-500/50 font-black text-xl flex items-center justify-center gap-3 transition disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Rocket className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={28} />
                      Publish Product
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'myproducts' && (
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-black mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-3">
              <Crown size={40} className="text-yellow-400" />
              My Products
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-6 rounded-2xl border border-purple-500/30 backdrop-blur-xl hover:border-purple-500/50 transition">
                <p className="text-purple-300 text-sm mb-2 font-medium">Total Products</p>
                <p className="text-5xl font-black text-purple-400">{myProducts.length}</p>
              </div>
              <div className="bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 p-6 rounded-2xl border border-emerald-500/30 backdrop-blur-xl hover:border-emerald-500/50 transition">
                <p className="text-emerald-300 text-sm mb-2 font-medium">Total Sales</p>
                <p className="text-5xl font-black text-emerald-400">{myProducts.reduce((sum, p) => sum + (p.sales || 0), 0)}</p>
              </div>
              <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 p-6 rounded-2xl border border-cyan-500/30 backdrop-blur-xl hover:border-cyan-500/50 transition">
                <p className="text-cyan-300 text-sm mb-2 font-medium">Total Revenue</p>
                <p className="text-5xl font-black text-cyan-400">${totalRevenue.toFixed(2)}</p>
              </div>
            </div>

            {myProducts.length === 0 ? (
              <div className="text-center py-20 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-3xl border border-purple-500/20 backdrop-blur-xl">
                <Package size={80} className="mx-auto text-purple-500/30 mb-4" />
                <p className="text-purple-300 text-xl mb-6">You haven't published any products yet</p>
                <button onClick={() => setView('upload')} className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 font-bold flex items-center gap-3 mx-auto transition group">
                  <Upload className="group-hover:-translate-y-1 transition-transform" size={20} />
                  Publish Your First Product
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myProducts.map(product => (
                  <div key={product.id} className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-2xl border border-purple-500/20 backdrop-blur-xl overflow-hidden hover:border-purple-500/50 transition group">
                    <img src={product.image_url} alt={product.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform" />
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-bold text-lg flex-1 text-purple-100">{product.title}</h3>
                        <span className="text-pink-400 font-black text-xl ml-2">${product.price}</span>
                      </div>
                      <p className="text-purple-300/70 text-sm mb-4 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between mb-4">
                        <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-xs font-semibold border border-purple-500/30">{product.category}</span>
                        <div className="flex items-center gap-2 text-emerald-400 font-bold">
                          <TrendingUp size={16} />
                          <span>{product.sales || 0} sales</span>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-purple-500/20">
                        <p className="text-sm text-purple-300">Revenue: <span className="font-black text-cyan-400 text-lg">${((product.sales || 0) * product.price).toFixed(2)}</span></p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'purchases' && (
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-black mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-3">
              <Download size={40} className="text-purple-400" />
              My Purchases
            </h2>
            {purchasedProducts.length === 0 ? (
              <div className="text-center py-20 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-3xl border border-purple-500/20 backdrop-blur-xl">
                <Download size={80} className="mx-auto text-purple-500/30 mb-4" />
                <p className="text-purple-300 text-xl mb-6">You haven't purchased anything yet</p>
                <button onClick={() => setView('home')} className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 font-bold transition">
                  Browse Marketplace
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {purchasedProducts.map(product => (
                  <div key={product.id} className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-2xl border border-purple-500/20 backdrop-blur-xl overflow-hidden hover:border-emerald-500/50 transition group">
                    <img src={product.image_url} alt={product.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform" />
                    <div className="p-6">
                      <h3 className="font-bold text-xl mb-2 text-purple-100">{product.title}</h3>
                      <p className="text-purple-300/70 text-sm mb-3 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between mb-4">
                        <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-xs font-semibold border border-purple-500/30">{product.category}</span>
                        <span className="text-purple-400 text-sm font-medium">Paid ${product.price}</span>
                      </div>
                      <a 
                        href={product.file_url} 
                        download
                        className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 rounded-xl hover:shadow-lg hover:shadow-emerald-500/50 flex items-center justify-center gap-2 font-bold transition group block text-center"
                      >
                        <Download size={20} className="group-hover:translate-y-1 transition-transform" />
                        Download Now
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mt-20 border-t border-purple-500/20 backdrop-blur-xl bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-purple-300 mb-2 flex items-center justify-center gap-2">
              <Zap className="text-purple-400" size={20} />
              © 2025 DigiMarket - The Future of Digital Commerce
            </p>
            <p className="text-purple-400/70 text-sm">Powered by React, Supabase & Tailwind CSS</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -50px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(50px, 50px) scale(1.05); }
        }
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scale-in {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

export default App;