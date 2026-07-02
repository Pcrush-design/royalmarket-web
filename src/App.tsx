import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  User, 
  LogIn, 
  Sparkles, 
  AlertCircle, 
  RefreshCw, 
  LogOut,
  ChevronRight,
  Shield,
  Tag,
  HelpCircle,
  TrendingDown,
  TrendingUp,
  Package
} from "lucide-react";
import { Product, User as UserType, PricingLog } from "./types";
import AdminDashboard from "./components/AdminDashboard";
import ProductManagement from "./components/ProductManagement";
import CustomerCatalog from "./components/CustomerCatalog";
import ShoppingConcierge from "./components/ShoppingConcierge";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Active credentials states
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [authToken, setAuthToken] = useState<string>("");
  const [activeRole, setActiveRole] = useState<"admin" | "customer">("customer");

  // Load Products & logs catalog values
  const [products, setProducts] = useState<Product[]>([]);
  const [recentLogs, setRecentLogs] = useState<PricingLog[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Authentication Forms State
  const [isLoginPanel, setIsLoginPanel] = useState(true);
  const [emailInput, setEmailInput] = useState("customer@royalmarket.com");
  const [passwordInput, setPasswordInput] = useState("customer123");
  const [nameInput, setNameInput] = useState("");
  const [authError, setAuthError] = useState("");

  const fetchCatalogAndLogs = async () => {
    try {
      setLoadingProducts(true);
      // Products
      const prodRes = await fetch("/api/products");
      const prodContentType = prodRes.headers.get("content-type");
      if (prodRes.ok && prodContentType && prodContentType.includes("application/json")) {
        const prodData = await prodRes.json();
        setProducts(prodData.products || []);
      } else {
        console.warn("Products endpoint returned invalid response:", prodRes.status);
      }

      // Logs
      const logsRes = await fetch("/api/pricing/logs");
      const logsContentType = logsRes.headers.get("content-type");
      if (logsRes.ok && logsContentType && logsContentType.includes("application/json")) {
        const logsData = await logsRes.json();
        setRecentLogs(logsData.logs || []);
      } else {
        console.warn("Pricing logs endpoint returned invalid response:", logsRes.status);
      }
    } catch (err) {
      console.error("Backend offline. Retrying socket bindings...", err);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchCatalogAndLogs();
    
    // Auto refresh catalog rates in background check every 8 seconds
    const interval = setInterval(() => {
      fetchCatalogAndLogs();
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Quick sign-in bypasses to assist developers/preview and keep testing seamless
  const handleQuickBypass = async (role: "admin" | "customer") => {
    setAuthError("");
    const targetEmail = role === "admin" ? "admin@royalmarket.com" : "customer@royalmarket.com";
    
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: "bypass" })
      });
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        setCurrentUser(data.user);
        setAuthToken(data.token);
        setActiveRole(data.user.role);
        // Refresh catalog bounds instantly after log-in
        fetchCatalogAndLogs();
      } else {
        setAuthError("Bypass server connection offline.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Regular login submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const targetUrl = isLoginPanel ? "/api/auth/login" : "/api/auth/register";
    const payload = isLoginPanel 
      ? { email: emailInput, password: passwordInput }
      : { email: emailInput, password: passwordInput, name: nameInput, role: "customer" };

    try {
      const res = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (res.ok) {
          setCurrentUser(data.user);
          setAuthToken(data.token);
          setActiveRole(data.user.role);
          fetchCatalogAndLogs();
        } else {
          setAuthError(data.error || "Authentication refused.");
        }
      } else {
        setAuthError("Server gateway currently unavailable.");
      }
    } catch (err) {
      setAuthError("Remote gateway offline.");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken("");
    setEmailInput("");
    setPasswordInput("");
    setNameInput("");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col font-sans transition-all duration-300">
      
      {/* 1. AUTHENTICATION LOGIN DOORWAY */}
      {!currentUser ? (
        <div className="flex-1 flex items-center justify-center p-4 min-h-screen relative overflow-hidden bg-gradient-to-br from-[#0A0A0A] via-[#101010] to-[#0A0A0A]">
          {/* Majestic ambient background highlights */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-600/5 rounded-full blur-3xl pointer-events-none" />

          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md bg-[#141414] border border-white/10 rounded-xl p-6 md:p-8 space-y-6 shadow-2xl relative z-10"
          >
            {/* Title Block */}
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold tracking-tight text-amber-500 uppercase font-sans">RoyalMarket</h1>
              <p className="text-xs text-white/45">Intelligent Algorithmic E-Commerce Cabinet Hub</p>
            </div>

            {/* Quick Gate Bypasses */}
            <div className="grid grid-cols-2 gap-2 bg-[#0A0A0A] p-2 rounded-xl border border-white/5">
              <button
                id="btn-quick-customer"
                onClick={() => handleQuickBypass("customer")}
                className="flex flex-col items-center gap-1 hover:bg-[#141414] border border-transparent hover:border-white/10 p-2 rounded-lg text-xs tracking-wider transition-all cursor-pointer font-bold"
              >
                <User className="w-4 h-4 text-amber-400" />
                <span className="text-white/80">Customer Access</span>
                <span className="text-[9px] font-mono text-white/40">Demo Gateway</span>
              </button>
              
              <button
                id="btn-quick-admin"
                onClick={() => handleQuickBypass("admin")}
                className="flex flex-col items-center gap-1 hover:bg-[#141414] border border-transparent hover:border-white/10 p-2 rounded-lg text-xs tracking-wider transition-all cursor-pointer font-bold"
              >
                <Shield className="w-4 h-4 text-amber-400" />
                <span className="text-white/80">Admin Clearance</span>
                <span className="text-[9px] font-mono text-white/40 font-bold">Configure Engine</span>
              </button>
            </div>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-[10px] uppercase font-mono tracking-wider text-white/30 font-bold">Or Sign In Custom</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            {/* General form */}
            <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs font-mono">
              {!isLoginPanel && (
                <div className="space-y-1.5">
                  <label className="text-white/50 uppercase text-[9px] tracking-wide">Full Name</label>
                  <input
                    id="inp-auth-name"
                    type="text"
                    required
                    placeholder="Enter full royal title"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full bg-[#0A0A0A] text-white border border-white/10 rounded-lg px-4 py-2 text-xs focus:outline-none focus:border-amber-500/60 transition-all text-ellipsis"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-white/50 uppercase text-[9px] tracking-wide">Email Ledger</label>
                <input
                  id="inp-auth-email"
                  type="email"
                  required
                  placeholder="e.g. member@royalmarket.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-[#0A0A0A] text-white border border-white/10 rounded-lg px-4 py-2 text-xs focus:outline-none focus:border-amber-500/60 transition-all text-ellipsis"
                />
              </div>

              <div className="space-y-1.5 font-mono">
                <label className="text-white/50 uppercase text-[9px] tracking-wide">Ledger Passphrase</label>
                <input
                  id="inp-auth-password"
                  type="password"
                  required
                  placeholder="Password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-[#0A0A0A] text-white border border-white/10 rounded-lg px-4 py-2 text-xs focus:outline-none focus:border-amber-500/60 transition-all"
                />
              </div>

              {authError && (
                <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg text-rose-400 flex items-center gap-2 text-[10px] leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                id="btn-auth-submit"
                type="submit"
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-600 border border-amber-400 text-black py-3 rounded-lg font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg hover:from-amber-450 hover:to-yellow-550 shadow-amber-550/10 mt-3"
              >
                {isLoginPanel ? "Authenticate into markets" : "Register Sovereign Account"}
              </button>
            </form>

            <div className="text-center font-mono">
              <button
                id="btn-auth-toggle-panel"
                onClick={() => {
                  setAuthError("");
                  setIsLoginPanel(!isLoginPanel);
                }}
                className="text-[11px] text-amber-500/80 hover:text-amber-400 underline decoration-dashed text-center cursor-pointer"
              >
                {isLoginPanel ? "Create royal account" : "Exist ledger member? Login"}
              </button>
            </div>
          </motion.div>
        </div>
      ) : (

        // 2. MAIN SYSTEM LAYOUT PORTAL
        <div className="flex flex-col min-h-screen">
          {/* Luxury Prestigious Header */}
          <header className="bg-[#0D0D0D] border-b border-white/10 py-4 px-6 relative z-30 sticky top-0 shadow-xl backdrop-blur-md bg-opacity-95">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-amber-500 flex items-center justify-center text-black font-bold text-xl italic select-none">
                  R
                </div>
                <div>
                  <h1 className="text-base font-bold tracking-tight text-amber-500 uppercase flex items-center gap-1.5 leading-none">
                    RoyalMarket
                  </h1>
                </div>
              </div>

              {/* Core interactive switch controllers & User status info block */}
              <div className="flex items-center gap-3 flex-wrap">
                {/* Switch Viewports dynamically if Admin registered */}
                {currentUser.role === "admin" && (
                  <div className="flex bg-[#0A0A0A] rounded-lg p-1 border border-white/5">
                    <button
                      id="btn-toggle-customer-role"
                      onClick={() => setActiveRole("customer")}
                      className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                        activeRole === "customer" 
                          ? "bg-amber-500 text-black font-black" 
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      <User className="w-3 h-3" />
                      Shopping View
                    </button>
                    <button
                      id="btn-toggle-admin-role"
                      onClick={() => setActiveRole("admin")}
                      className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                        activeRole === "admin" 
                          ? "bg-amber-500 text-black font-black" 
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      <Shield className="w-3 h-3" />
                      Admin Core
                    </button>
                  </div>
                )}

                {/* Account Details & Log out with Avatar matching the bento design */}
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-[10px] text-white/40 uppercase font-bold tracking-tighter leading-none">Current Role</p>
                    <p className="text-xs text-white capitalize mt-0.5">
                      {currentUser.role === "admin" ? "System Administrator" : currentUser.name}
                    </p>
                  </div>
                  
                  <div className="w-9 h-9 rounded-full border border-amber-500/50 p-0.5 shrink-0">
                    <div className="w-full h-full rounded-full bg-gradient-to-tr from-amber-600 to-amber-200"></div>
                  </div>

                  <button
                    id="btn-user-logout"
                    onClick={handleLogout}
                    className="p-1 px-2.5 bg-[#141414] hover:bg-[#202020] text-white/60 hover:text-rose-400 rounded border border-white/5 transition-all cursor-pointer flex items-center gap-1"
                    title="Seal ledger & sign out"
                  >
                    <LogOut className="w-3 h-3" />
                    <span className="text-[9px] font-mono font-bold">Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Sliding Tick Banner overlay showing real-time surge adjustments */}
          {recentLogs.length > 0 && (
            <div className="bg-[#0D0D0D] border-b border-white/5 py-2 overflow-hidden text-[10.5px] font-mono relative z-20 shadow">
              <div className="max-w-7xl mx-auto px-6 flex items-center gap-3">
                <span className="bg-amber-500 text-black px-2 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-widest shrink-0 border border-amber-400">
                  Surge Ticker
                </span>
                
                <div className="flex-1 overflow-hidden relative h-5">
                  <motion.div 
                    initial={{ x: "100%" }}
                    animate={{ x: "-100%" }}
                    transition={{ ease: "linear", duration: 32, repeat: Infinity }}
                    className="absolute whitespace-nowrap text-white/50 flex gap-8 py-0.5"
                  >
                    {recentLogs.slice(0, 5).map((log) => {
                      const isUp = log.changePercent > 0;
                      return (
                        <div key={log.id} className="flex items-center gap-1.5 shrink-0">
                          <span className="font-bold text-white/80">{log.productName}:</span>
                          <span className={`font-black font-mono ${isUp ? "text-emerald-450" : "text-rose-450"}`}>
                            {isUp ? `+₦${log.newPrice - log.oldPrice} (+${log.changePercent}%)` : `-₦${Math.abs(log.newPrice - log.oldPrice)} (${log.changePercent}%)`}
                          </span>
                          <span className="text-white/30 text-[9.5px]">({log.reason})</span>
                        </div>
                      );
                    })}
                  </motion.div>
                </div>
                
                <button
                  id="btn-ticker-refresh"
                  onClick={fetchCatalogAndLogs}
                  className="p-1 hover:bg-[#141414] rounded border border-transparent hover:border-white/10 text-white/40 hover:text-amber-500 transition-all cursor-pointer"
                  title="Synchronize registries manually"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* 3. WORKING VIEWPORT CONTAINER */}
          <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6 space-y-8">
            <AnimatePresence mode="wait">
              
              {/* ADMIN MODE */}
              {activeRole === "admin" ? (
                <motion.div
                  key="admin-workspace"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-12"
                >
                  {/* Dashboard Visualizer */}
                  <AdminDashboard 
                    authToken={authToken} 
                    onRefreshProducts={fetchCatalogAndLogs} 
                    products={products}
                  />

                  {/* Product CRUD Controller & parameter adjustment sliders */}
                  <ProductManagement 
                    authToken={authToken} 
                    products={products} 
                    onRefreshProducts={fetchCatalogAndLogs} 
                  />
                </motion.div>
              ) : (

                // CUSTOMER SHOPPING MODE
                <motion.div
                  key="customer-shopping"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-10"
                >
                  {/* Slogan Banner in bento style */}
                  <div className="bg-[#141414] border border-white/5 rounded-xl p-6 md:p-8 relative overflow-hidden flex flex-col justify-center min-h-[160px] shadow-xl group">
                    <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-amber-500/5 to-transparent pointer-events-none" />
                    <div className="space-y-2 relative z-10 max-w-xl">
                      <span className="text-amber-500 font-mono text-xs uppercase tracking-widest font-bold flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: "10s" }} /> RoyalMarket
                      </span>
                      <h2 className="text-lg md:text-xl font-bold text-white tracking-tight leading-tight">Smart Shopping, Better Prices, Faster Delivery</h2>
                      <p className="text-white/45 text-xs leading-relaxed">Welcome to RoyalMarket, Nigeria's trusted online marketplace where innovation meets convenience. We bring together a wide range of quality products, including electronics, fashion, groceries, beauty products, home essentials, and more, all at competitive prices designed to give you the best value for your money.</p>
                    </div>
                  </div>

                  {/* Customer Catalog */}
                  <CustomerCatalog 
                    products={products} 
                    onRefreshProducts={fetchCatalogAndLogs}
                    authToken={authToken}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Elegant Footer Details */}
          <footer className="h-10 bg-[#0D0D0D] border-t border-white/5 flex items-center justify-between px-8 text-[10px] text-white/30 font-mono uppercase mt-auto">
            <div className="flex gap-6">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> AI Engine Active
              </span>
              <span>Sync Status: Stable</span>
            </div>
            <div>© 2026 RoyalMarket Intelligence Systems • Node ID: LON-822</div>
          </footer>

          {/* Bartholomew Chatbot Widget always active for guidance */}
          <ShoppingConcierge authToken={authToken} activeCategory="All" />

        </div>
      )}
    </div>
  );
}
