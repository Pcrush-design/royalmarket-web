import { useState } from "react";
import { 
  ShoppingCart, 
  Search, 
  Trash2, 
  Eye, 
  Check, 
  ArrowRight, 
  FileText, 
  User, 
  Sparkles, 
  PackageCheck,
  Tag, 
  AlertCircle,
  TrendingDown,
  TrendingUp,
  X,
  CreditCard,
  Printer,
  ChevronRight
} from "lucide-react";
import { Product, CartItem, Order } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface CustomerCatalogProps {
  products: Product[];
  onRefreshProducts: () => void;
  authToken: string;
}

export default function CustomerCatalog({ products, onRefreshProducts, authToken }: CustomerCatalogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  // Cart state stored client-side
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Active viewed product detail module modal
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);

  // checkout receipt/invoice state
  const [activeInvoice, setActiveInvoice] = useState<Order | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  // Fetch unique categories
  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];

  // Filtering products
  const filteredProducts = products.filter((prod) => {
    const matchesCategory = selectedCategory === "All" || prod.category === selectedCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          prod.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Simulator helper: clicking "Inspect Product Specs" triggers a traffic hit
  const handleInspectProduct = async (prod: Product) => {
    setViewingProduct(prod);
    try {
      const res = await fetch(`/api/products/${prod.id}/visit`, { method: "POST" });
      if (res.ok) {
        onRefreshProducts(); // Redraw catalog to display newly accrued demand score/views!
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = (prod: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.productId === prod.id);
      if (existing) {
        if (existing.quantity >= prod.stockQuantity) {
          alert(`Forgive us. Only ${prod.stockQuantity} items of ${prod.name} are current in stock!`);
          return prevCart;
        }
        return prevCart.map((item) => 
          item.productId === prod.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { productId: prod.id, product: prod, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId: string, qty: number, maxStock: number) => {
    if (qty <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    if (qty > maxStock) {
      alert(`Forgive us. Merely ${maxStock} units of this piece are available on shelves.`);
      return;
    }
    setCart((prev) => 
      prev.map((item) => (item.productId === productId ? { ...item, quantity: qty } : item))
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setCheckingOut(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify({ cartItems: cart })
      });

      const data = await res.json();
      if (res.ok) {
        setActiveInvoice(data.order);
        setCart([]); // Clear cart
        onRefreshProducts(); // Refresh stocks & dynamic algorithms after checkout changes
      } else {
        alert(data.error || "Checkout processing error occurred.");
      }
    } catch (err) {
      console.error("Payment simulator offline error", err);
    } finally {
      setCheckingOut(false);
    }
  };

  const cartTotal = cart.reduce((acc, item) => {
    // Look up the most recent live catalog dynamicPrice to keep cart values matching current rates
    const currentLiveValue = products.find((p) => p.id === item.productId)?.dynamicPrice || item.product.dynamicPrice;
    return acc + currentLiveValue * item.quantity;
  }, 0);

  return (
    <div className="space-y-6 font-sans text-slate-200">
      {/* Filtering Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
        {/* Department selectors */}
        <div className="flex flex-wrap gap-1.5 order-2 md:order-1">
          {categories.map((cat) => (
            <button
              id={`btn-cat-${cat}`}
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all border cursor-pointer ${
                selectedCategory === cat 
                  ? "bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-md shadow-amber-500/10" 
                  : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-750"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Live Search & Cart Toggle */}
        <div className="flex items-center gap-3 w-full md:w-auto order-1 md:order-2">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input
              id="inp-catalog-search"
              type="text"
              placeholder="Search Royal Closet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 text-slate-200 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-amber-500/60 transition-all font-medium"
            />
          </div>

          <button
            id="btn-cart-toggle"
            onClick={() => setIsCartOpen(!isCartOpen)}
            className="relative flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-600 border border-amber-400 text-slate-950 px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer hover:from-amber-450 hover:to-yellow-550 shrink-0"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Bag ({cart.reduce((s, c) => s + c.quantity, 0)})</span>
            {cart.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-slate-100 text-slate-950 font-mono font-black text-[9px] w-5 h-5 rounded-full border-2 border-slate-900 flex items-center justify-center animate-pulse">
                {cart.reduce((s, c) => s + c.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Product Display Shelf */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((prod) => {
          const isMarkup = prod.dynamicPrice > prod.originalPrice;
          const isMarkdown = prod.dynamicPrice < prod.originalPrice;
          const percentageFluct = parseFloat((((prod.dynamicPrice - prod.originalPrice) / prod.originalPrice) * 100).toFixed(1));

          return (
            <motion.div
              id={`prod-card-${prod.id}`}
              key={prod.id}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="bg-[#121212] border border-white/5 hover:border-amber-500/30 rounded-xl overflow-hidden flex flex-col justify-between group transition-all duration-300 shadow-xl hover:shadow-[0_0_30px_rgba(245,158,11,0.06)] relative"
            >
              {/* Image Container with luxury pedestal styling */}
              <div className="bg-gradient-to-b from-[#181818] to-[#0c0c0c] h-48 flex items-center justify-center text-7xl select-none relative overflow-hidden border-b border-white/5">
                {/* Radial Spotlight Glow behind the item */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.07)_0%,transparent_70%)] pointer-events-none" />
                
                {/* Clean fashion-style category label */}
                <div className="absolute top-3 left-3">
                  <span className="text-[8px] font-bold tracking-widest uppercase bg-[#0d0d0d] border border-white/10 text-white/50 px-2.5 py-1 rounded-md">
                    {prod.category}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className={`text-[9px] font-bold font-mono px-2.5 py-1 rounded-full border tracking-wide flex items-center gap-1 ${
                    prod.stockQuantity <= 5 
                      ? "bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse" 
                      : "bg-[#0d0d0d]/90 border-white/5 text-white/40"
                  }`}>
                    {prod.stockQuantity <= 5 ? (
                      <>
                        <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-ping" />
                        SCARCE: {prod.stockQuantity} Left
                      </>
                    ) : (
                      `Stock: ${prod.stockQuantity}`
                    )}
                  </span>
                </div>

                {/* Floating Dynamic Pricing Indicator Tag */}
                {percentageFluct !== 0 && (
                  <div className="absolute bottom-3 right-3">
                    <span className={`text-[9px] font-mono border font-bold flex items-center gap-1.5 px-2.5 py-1 rounded-md shadow-md ${
                      isMarkup 
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                        : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                    }`}>
                      {isMarkup ? <TrendingUp className="w-3 h-3 text-emerald-400" /> : <TrendingDown className="w-3 h-3 text-rose-400" />}
                      {isMarkup ? `+${percentageFluct}% Dynamic Surcharge` : `${percentageFluct}% Dynamic Savings`}
                    </span>
                  </div>
                )}

                {/* Main product representation image */}
                {prod.imageUrl.startsWith("http") ? (
                  <img 
                    src={prod.imageUrl} 
                    alt={prod.name} 
                    referrerPolicy="no-referrer" 
                    className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-108 duration-500" 
                  />
                ) : (
                  <span className="transition-transform group-hover:scale-112 duration-500 filter drop-shadow-[0_12px_12px_rgba(245,158,11,0.18)] z-10">{prod.imageUrl}</span>
                )}
              </div>

              {/* Title and details */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-sm text-white group-hover:text-amber-500 transition-colors duration-200 tracking-wide line-clamp-1">{prod.name}</h4>
                  <p className="text-white/45 text-xs leading-relaxed line-clamp-2">{prod.description}</p>
                </div>

                {/* Dynamic Price Display */}
                <div className="border-t border-white/5 pt-4">
                  <div className="flex justify-between items-end">
                    <div className="flex flex-col">
                      <span className="text-[8px] text-white/30 font-mono tracking-widest uppercase font-bold">Valuation index</span>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-lg font-bold text-amber-500 font-mono">₦{prod.dynamicPrice.toLocaleString()}</span>
                        {percentageFluct !== 0 && (
                          <span className="text-xs text-white/20 font-mono line-through">₦{prod.originalPrice.toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                    

                  </div>
                </div>



                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/5">
                  <button
                    id={`btn-inspect-${prod.id}`}
                    onClick={() => handleInspectProduct(prod)}
                    className="flex justify-center items-center gap-1.5 bg-[#161616] border border-white/5 text-white/70 hover:bg-[#1f1f1f] hover:text-amber-500 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspect Details
                  </button>

                  <button
                    id={`btn-add-cart-${prod.id}`}
                    onClick={() => handleAddToCart(prod)}
                    disabled={prod.stockQuantity === 0}
                    className={`flex justify-center items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold tracking-wider transition-all border cursor-pointer ${
                      prod.stockQuantity === 0 
                        ? "bg-white/[0.02] border-white/5 text-white/20 cursor-not-allowed" 
                        : "bg-gradient-to-r from-amber-500 to-yellow-600 border-amber-400 text-slate-950 hover:from-amber-450 hover:to-yellow-550 active:scale-95"
                    }`}
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    {prod.stockQuantity === 0 ? "OUT OF STOCK" : "ACQUIRE"}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Cart Drawer Modal */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end font-sans">
            <motion.div
              id="sidebar-cart"
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="w-full max-w-[420px] bg-slate-900 border-l border-amber-500/25 p-5 flex flex-col justify-between h-full"
            >
              {/* Header */}
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-amber-500" />
                  <h3 className="font-bold text-sm text-slate-200 tracking-wide uppercase">Your Royal Bag</h3>
                </div>
                <button
                  id="btn-cart-close"
                  onClick={() => setIsCartOpen(false)}
                  className="text-slate-400 hover:text-amber-500 p-1 rounded border border-transparent hover:border-amber-500/20"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto py-4 space-y-4 divide-y divide-slate-850 scrollbar-thin scrollbar-thumb-slate-800">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 space-y-3">
                    <ShoppingCart className="w-12 h-12 text-slate-700 animate-pulse" />
                    <p className="text-slate-500 text-xs text-center font-mono">YOUR SOVEREIGN BAG IS CURRENTLY EMPTY.</p>
                  </div>
                ) : (
                  cart.map((item, index) => {
                    const liveProd = products.find((p) => p.id === item.productId) || item.product;
                    return (
                      <div key={item.productId} className={`flex justify-between items-start pt-3 ${index === 0 ? 'pt-0 border-t-0' : ''}`}>
                        <div className="flex gap-2.5">
                          <div className="bg-[#0d0d0d] border border-white/10 rounded h-11 w-11 flex items-center justify-center select-none shrink-0 overflow-hidden relative">
                            {liveProd.imageUrl.startsWith("http") ? (
                              <img 
                                src={liveProd.imageUrl} 
                                alt={liveProd.name} 
                                referrerPolicy="no-referrer" 
                                className="w-full h-full object-cover" 
                              />
                            ) : (
                              <span className="text-xl">{liveProd.imageUrl}</span>
                            )}
                          </div>
                          <div>
                            <h5 className="font-bold text-[11px] text-slate-200 line-clamp-1 pr-6 leading-none">{liveProd.name}</h5>
                            <span className="text-[9px] font-semibold text-slate-500 uppercase font-mono mt-0.5 inline-block">{liveProd.category}</span>
                            
                            {/* Quantity buttons */}
                            <div className="flex items-center gap-1.5 mt-2 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 w-fit">
                              <button
                                id={`btn-qty-dec-${item.productId}`}
                                onClick={() => updateCartQuantity(item.productId, item.quantity - 1, liveProd.stockQuantity)}
                                className="text-slate-400 hover:text-amber-500 px-1 font-extrabold text-xs"
                              >
                                -
                              </button>
                              <span className="text-[10px] font-mono text-slate-200 mx-1">{item.quantity}</span>
                              <button
                                id={`btn-qty-inc-${item.productId}`}
                                onClick={() => updateCartQuantity(item.productId, item.quantity + 1, liveProd.stockQuantity)}
                                className="text-slate-400 hover:text-amber-500 px-1 font-extrabold text-xs"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0 pl-2">
                          <span className="text-xs font-bold text-slate-200 font-mono">₦{liveProd.dynamicPrice * item.quantity}</span>
                          <span className="text-[9px] text-slate-550 font-mono mt-0.5">(₦{liveProd.dynamicPrice} ea)</span>
                          
                          <button
                            id={`btn-cart-remove-${item.productId}`}
                            onClick={() => handleRemoveFromCart(item.productId)}
                            className="text-slate-500 hover:text-rose-450 p-1 mt-1 border border-transparent hover:border-slate-800 rounded transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Invoice Footer */}
              <div className="border-t border-slate-800 pt-4 space-y-4">
                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between text-slate-450">
                    <span>Ledger subtotal</span>
                    <span>₦{cartTotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-450">
                    <span>Priority secure transport</span>
                    <span className="text-emerald-400 font-bold">GRATUITOUS / COMPLIMENTARY</span>
                  </div>
                  <div className="flex justify-between text-slate-200 text-sm font-bold pt-2 border-t border-slate-850">
                    <span className="text-amber-400">GRAND TOTAL</span>
                    <span className="text-amber-400">₦{cartTotal}</span>
                  </div>
                </div>

                <button
                  id="btn-checkout-process"
                  onClick={handleCheckout}
                  disabled={cart.length === 0 || checkingOut}
                  className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-600 border border-amber-400 text-slate-950 font-black py-3.5 rounded-xl uppercase tracking-wider text-xs shadow-lg shadow-amber-550/10 cursor-pointer disabled:bg-slate-950 disabled:border-slate-850 disabled:text-slate-600 disabled:cursor-not-allowed hover:from-amber-450 hover:to-yellow-550"
                >
                  {checkingOut ? (
                    <div className="w-5 h-5 border-2 border-slate-950 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      Checkout and Procure
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {viewingProduct && (
          <div className="fixed inset-0 z-55 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center p-4 font-sans">
            <motion.div
              id="product-detail-modal"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl bg-slate-900 border border-amber-500/25 rounded-2xl p-6 relative overflow-hidden shadow-2xl space-y-4"
            >
              <button
                id="btn-modal-close"
                onClick={() => setViewingProduct(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-amber-400 p-1 hover:border hover:border-amber-500/20 rounded"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col md:flex-row gap-5">
                <div className="bg-slate-950 rounded-2xl text-7xl select-none flex items-center justify-center shrink-0 w-full md:w-40 h-40 border border-slate-850 overflow-hidden relative">
                  {viewingProduct.imageUrl.startsWith("http") ? (
                    <img 
                      src={viewingProduct.imageUrl} 
                      alt={viewingProduct.name} 
                      referrerPolicy="no-referrer" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="p-6">{viewingProduct.imageUrl}</span>
                  )}
                </div>

                <div className="space-y-3 flex-1">
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-widest bg-amber-500/10 border border-amber-500/25 px-2.5 py-0.5 rounded text-amber-400">
                      {viewingProduct.category}
                    </span>
                    <h3 className="font-bold text-base text-slate-100 mt-2 tracking-wide leading-none">{viewingProduct.name}</h3>
                  </div>

                  <p className="text-slate-400 text-xs leading-relaxed">{viewingProduct.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-slate-850 pt-3">
                    <div className="bg-slate-950 p-2 rounded">
                      <p className="text-slate-500 text-[8px] uppercase">Original Cost Base</p>
                      <p className="text-slate-350 mt-0.5">₦ {viewingProduct.originalPrice}</p>
                    </div>
                    <div className="bg-slate-950 p-2 rounded border border-amber-500/15">
                      <p className="text-amber-500 text-[8px] uppercase font-bold">Live Dynamic Surcharge</p>
                      <p className="text-amber-400 font-bold mt-0.5">₦ {viewingProduct.dynamicPrice}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-850 pt-3">
                <button
                  id="btn-modal-close-down"
                  onClick={() => setViewingProduct(null)}
                  className="bg-slate-950 border border-slate-850 text-slate-400 hover:bg-slate-850 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  REVERCE BACK
                </button>
                <button
                  id="btn-modal-buy"
                  onClick={() => {
                    handleAddToCart(viewingProduct);
                    setViewingProduct(null);
                  }}
                  disabled={viewingProduct.stockQuantity === 0}
                  className="bg-gradient-to-r from-amber-500 to-yellow-600 border border-amber-400 text-slate-950 font-bold px-5 py-2 rounded-lg text-xs tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-550/10"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  ACQUIRE AND BAG ITEM
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* grand printable royal invoice ledger receipt */}
      <AnimatePresence>
        {activeInvoice && (
          <div className="fixed inset-0 z-55 bg-slate-950/85 backdrop-blur-md flex justify-center items-center p-4 font-sans">
            <motion.div
              id="invoice-modal"
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="w-full max-w-lg bg-white text-slate-900 border border-slate-300 rounded-2xl overflow-hidden shadow-2xl p-6 md:p-8 space-y-6"
            >
              {/* Receipt Header */}
              <div className="flex justify-between items-start border-b border-dashed border-slate-300 pb-5">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xl">👑</span>
                    <h3 className="font-sans font-black text-xl tracking-wider text-slate-950">RoyalMarket</h3>
                  </div>
                  <p className="text-[10px] uppercase font-mono tracking-widest text-slate-450 mt-1">Sovereign Luxury Logistics LLC</p>
                </div>
                <div className="text-right font-mono text-[10px] text-slate-500">
                  <p className="font-bold text-slate-850">INVOICE TRANSACTION</p>
                  <p className="text-amber-600">{activeInvoice.invoiceNumber}</p>
                  <p className="text-[9px] mt-0.5">{new Date(activeInvoice.createdAt).toLocaleString()}</p>
                </div>
              </div>

              {/* Status Ribbon */}
              <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg p-3 flex items-center gap-2.5">
                <PackageCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-emerald-850">LEDGER TRANSACTION COMPLETED</h4>
                  <p className="text-[10px] text-slate-550">Dynamic lock price successfully funded & allocated to priority queue.</p>
                </div>
              </div>

              {/* Line items list */}
              <div className="space-y-3 font-mono text-xs">
                <p className="font-bold text-slate-850 uppercase text-[10px] tracking-wider border-b border-slate-200 pb-1.5">Procured Items</p>
                
                <div className="divide-y divide-slate-100">
                  {activeInvoice.items.map((it) => (
                    <div key={it.productId} className="flex justify-between items-center py-2">
                      <div>
                        <p className="font-bold text-slate-800 leading-none">{it.name}</p>
                        <span className="text-[9px] text-slate-455 mt-1 inline-block font-sans">Complimentary Priority Wrap and Seal</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-bold text-slate-850">₦{it.price * it.quantity}</span>
                        <p className="text-[9px] text-slate-450">({it.quantity} x ₦{it.price})</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-200 pt-3 space-y-1.5 text-right">
                  <div className="flex justify-between text-slate-500 text-[10px]">
                    <span>LEDGER SUBTOTAL</span>
                    <span>₦{activeInvoice.totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[10px]">
                    <span>COMPLIMENTARY SECURE TRANSPORTS</span>
                    <span className="text-emerald-600 font-bold">GRATUITOUS</span>
                  </div>
                  <div className="flex justify-between text-slate-900 text-sm font-black pt-2 border-t border-double border-slate-350">
                    <span>PAID TOTAL AMOUNT</span>
                    <span className="text-amber-700">₦{activeInvoice.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* Action columns */}
              <div className="flex gap-2.5 pt-4 border-t border-slate-100">
                <button
                  id="btn-invoice-print"
                  onClick={() => window.print()}
                  className="flex-1 flex justify-center items-center gap-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-bold py-2.5 rounded-lg text-xs tracking-wider uppercase transition-all cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Receipt
                </button>
                
                <button
                  id="btn-invoice-close"
                  onClick={() => setActiveInvoice(null)}
                  className="flex-1 flex justify-center items-center gap-1 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-450 hover:to-yellow-550 text-slate-950 border border-amber-400 font-bold py-2.5 rounded-lg text-xs tracking-wide uppercase shadow-md transition-all cursor-pointer"
                >
                  Dismiss Receipt
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
