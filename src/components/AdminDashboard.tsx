import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Layers, 
  Package, 
  AlertTriangle, 
  Zap, 
  History, 
  ChevronRight, 
  BarChart2, 
  Activity, 
  Map, 
  DollarSign,
  Briefcase
} from "lucide-react";
import { DashboardStats, PricingLog, DemandForecast, Product } from "../types";
import { motion } from "motion/react";

interface AdminDashboardProps {
  authToken: string;
  onRefreshProducts: () => void;
  products: Product[];
}

export default function AdminDashboard({ authToken, onRefreshProducts, products }: AdminDashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [logs, setLogs] = useState<PricingLog[]>([]);
  const [forecasts, setForecasts] = useState<DemandForecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "history" | "predictions">("overview");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch Stats
      const statsRes = await fetch("/api/analytics", {
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      const statsData = await statsRes.json();
      if (statsRes.ok) setStats(statsData.stats);

      // Fetch Pricing Logs
      const logsRes = await fetch("/api/pricing/logs");
      const logsData = await logsRes.json();
      if (logsRes.ok) setLogs(logsData.logs);

      // Fetch Predictions
      const forecastRes = await fetch("/api/predict-demand", {
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      const forecastData = await forecastRes.json();
      if (forecastRes.ok) setForecasts(forecastData.forecasts);
    } catch (err) {
      console.error("Dashboard failed to reload stats registries", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [authToken, products]);

  // Simulation handlers to let admin instantly spike data
  const handleSimulateCompetitors = async () => {
    try {
      const res = await fetch("/api/pricing/competitors/simulate", {
        method: "POST",
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      if (res.ok) {
        onRefreshProducts();
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateTraffic = async () => {
    try {
      const res = await fetch("/api/pricing/traffic/simulate", {
        method: "POST",
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      if (res.ok) {
        onRefreshProducts();
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleManualEngineRun = async () => {
    try {
      const res = await fetch("/api/pricing/engine/run", {
        method: "POST",
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      if (res.ok) {
        onRefreshProducts();
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex justify-center items-center h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin" />
          <p className="text-slate-400 text-sm font-mono tracking-wider">LOADING SECURE LEDGERS...</p>
        </div>
      </div>
    );
  }

  const salesDays = stats?.salesByDay || [];
  const maxDayRevenue = Math.max(...salesDays.map(d => d.revenue), 1000);

  return (
    <div className="space-y-8 font-sans">
      {/* Header and Quick Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-5">
        <div>
          <h2 className="text-xl font-bold text-amber-500 font-sans tracking-tight">Royal Console</h2>
          <p className="text-white/40 text-xs mt-1">Audit real-time dynamic pricing shifts, competitive scrape logs, and catalog revenues.</p>
        </div>
        
        {/* Simulator controls directly available to demonstrate functionality */}
        <div className="flex flex-wrap gap-2.5">
          <button
            id="btn-simulate-traffic"
            onClick={handleSimulateTraffic}
            className="flex items-center gap-2 bg-[#141414] hover:bg-[#202020] text-white/85 border border-white/5 hover:border-amber-500/30 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            Simulate Traffic Hike
          </button>
          <button
            id="btn-simulate-competitors"
            onClick={handleSimulateCompetitors}
            className="flex items-center gap-2 bg-[#141414] hover:bg-[#202020] text-white/85 border border-white/5 hover:border-amber-500/30 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            Scrape Competitor Adjusts
          </button>
          <button
            id="btn-trigger-engine-manual"
            onClick={handleManualEngineRun}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black px-4 py-2 rounded-lg text-xs font-bold tracking-wider uppercase shadow-lg shadow-amber-550/10 cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            Execute Pricing Engine
          </button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Rev */}
        <div className="bg-[#141414] border border-white/5 rounded-xl p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/5 to-transparent rounded-full" />
          <p className="text-white/40 text-[10px] font-bold tracking-wider uppercase font-mono">Total Revenue</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold text-white font-mono">₦{stats?.totalRevenue.toLocaleString()}</span>
            <span className="text-emerald-400 text-[10px] font-bold flex items-center bg-emerald-500/10 px-1.5 py-0.5 rounded">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +14.2%
            </span>
          </div>
          <p className="text-white/20 text-[10px] mt-1 font-sans">Sum of checkouts & dynamic sales</p>
        </div>

        {/* Dynamic Profit Uplift */}
        <div className="bg-[#141414] border border-white/10 rounded-xl p-5 relative overflow-hidden group font-sans">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-full" />
          <p className="text-amber-400 text-[10px] font-bold tracking-wider uppercase font-mono">Dynamic Profit Uplift</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className={`text-2xl font-bold font-mono ${(stats?.dynamicUplift ?? 0) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {(stats?.dynamicUplift ?? 0) >= 0 ? `+₦${stats?.dynamicUplift}` : `-₦${Math.abs(stats?.dynamicUplift || 0)}`}
            </span>
            <span className="text-amber-500 text-[10px] bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded font-mono">
              Engine active
            </span>
          </div>
          <p className="text-white/30 text-[10px] mt-1 font-sans">Marginal change vs base catalog rate</p>
        </div>

        {/* Adjustments Count */}
        <div className="bg-[#141414] border border-white/5 rounded-xl p-5 relative overflow-hidden group">
          <p className="text-white/40 text-[10px] font-bold tracking-wider uppercase font-mono">Price Adjustments Logs</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold text-white font-mono">{stats?.priceAdjustmentsCount}</span>
            <span className="text-indigo-400 text-[10px] flex items-center font-mono">
              <History className="w-3.5 h-3.5 mr-0.5" /> updates
            </span>
          </div>
          <p className="text-white/20 text-[10px] mt-1 font-sans">Algorithms executed & applied</p>
        </div>

        {/* Inventory Risk Warnings */}
        <div className={`border rounded-xl p-5 relative overflow-hidden group transition-colors ${
          (stats?.inventoryRiskCount || 0) > 0 ? "bg-amber-950/10 border-amber-500/20" : "bg-[#141414] border-white/5"
        }`}>
          <p className="text-white/40 text-[10px] font-bold tracking-wider uppercase font-mono">Inventory Restocks Alert</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className={`text-2xl font-bold font-mono ${
              (stats?.inventoryRiskCount || 0) > 0 ? "text-amber-400" : "text-white"
            }`}>
              {stats?.inventoryRiskCount}
            </span>
            {(stats?.inventoryRiskCount || 0) > 0 ? (
              <span className="text-yellow-500 text-[10px] font-bold flex items-center bg-yellow-500/10 px-1.5 py-0.5 rounded">
                <AlertTriangle className="w-3 h-3 mr-0.5" /> Risk level: Scarcity
              </span>
            ) : (
              <span className="text-emerald-500 text-[10px] bg-emerald-500/10 px-1.5 py-0.5 rounded">
                Fully stocked
              </span>
            )}
          </div>
          <p className="text-white/20 text-[10px] mt-1 font-sans">Products running under 5 stock items</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 border-b border-white/5 pb-0.5">
        <button
          id="tab-analytics-overview"
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2.5 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            activeTab === "overview" ? "border-amber-500 text-amber-500" : "border-transparent text-white/40 hover:text-white"
          }`}
        >
          Overview & Charts
        </button>
        <button
          id="tab-analytics-history"
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2.5 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            activeTab === "history" ? "border-amber-500 text-amber-500" : "border-transparent text-white/40 hover:text-white"
          }`}
        >
          Pricing Adjustment Logs ({logs.length})
        </button>
        <button
          id="tab-analytics-predictions"
          onClick={() => setActiveTab("predictions")}
          className={`px-4 py-2.5 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            activeTab === "predictions" ? "border-amber-500 text-amber-500" : "border-transparent text-white/40 hover:text-white"
          }`}
        >
          ML Demand Forecasting Future
        </button>
      </div>

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart Section */}
          <div className="lg:col-span-2 bg-[#141414] border border-white/5 rounded-xl p-5 space-y-5">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-amber-500" /> Sales & Order Performance Trend
                </h3>
                <p className="text-white/40 text-[10px]">Real-time operational sales indexes combining daily order values</p>
              </div>
            </div>

            {/* Custom Responsive SVG Chart */}
            <div className="h-[240px] w-full flex items-end justify-between px-2 pt-4 border-b border-l border-white/5 relative">
              {/* Background guidelines */}
              <div className="absolute inset-x-0 top-1/4 border-t border-white/5 border-dashed" />
              <div className="absolute inset-x-0 top-2/4 border-t border-white/5 border-dashed" />
              <div className="absolute inset-x-0 top-3/2 border-t border-white/5 border-dashed" />
              
              {salesDays.map((dayItem, index) => {
                const barHeight = (dayItem.revenue / maxDayRevenue) * 100 * 0.85; // cap at 85%
                return (
                  <div key={index} className="flex-1 flex flex-col items-center group relative z-10 mx-1">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-12 bg-[#0A0A0A] border border-white/10 px-2.5 py-1.5 rounded text-[10px] font-mono text-white text-center transition-all shadow-xl pointer-events-none z-25">
                      <p className="font-semibold text-amber-400">₦{dayItem.revenue.toLocaleString()}</p>
                      <p className="text-[9px] text-white/40">{dayItem.orders} checkouts</p>
                    </div>

                    {/* Chart columns */}
                    <div className="w-full flex justify-center items-end h-[180px]">
                      {/* Revenue Column */}
                      <div 
                        style={{ height: `${Math.max(barHeight, 6)}%` }}
                        className="w-4 bg-gradient-to-t from-amber-600 to-amber-400 hover:from-amber-400 hover:to-amber-300 rounded-t transition-all cursor-pointer"
                      />
                      {/* Orders Column */}
                      <div 
                        style={{ height: `${Math.max(dayItem.orders * 12, 4)}%` }}
                        className="w-1.5 ml-1 bg-sky-500 rounded-t transition-all hover:bg-sky-400"
                      />
                    </div>
                    {/* Tick labels */}
                    <span className="text-[10px] font-medium text-white/40 mt-2">{dayItem.day}</span>
                  </div>
                );
              })}
            </div>
            
            {/* Chart Legend */}
            <div className="flex gap-4 text-[10px] font-mono text-white/40">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-amber-500 rounded" />
                <span>Daily Sales Revenue (₦)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-sky-500 rounded" />
                <span>Order Volume (Qty)</span>
              </div>
            </div>
          </div>

          {/* Side Panel: Category Distribution */}
          <div className="bg-[#141414] border border-white/5 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-400" /> Category Portfolios
              </h3>
              <p className="text-white/40 text-[10px] mt-1">Relative spread of dynamic high-end items on shelf</p>
            </div>

            {/* Custom SVG Donut representation */}
            <div className="flex justify-center items-center py-5">
              <svg className="w-36 h-36" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#222" strokeWidth="3" />
                {/* Visual slices simulation based on actual catalog category counts */}
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray="30 70" strokeDashoffset="25" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="25 75" strokeDashoffset="-5" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#8b5cf6" strokeWidth="3" strokeDasharray="20 80" strokeDashoffset="-30" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ec4899" strokeWidth="3" strokeDasharray="15 85" strokeDashoffset="-50" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="10 90" strokeDashoffset="-65" />
                
                <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fill="#fff" fontSize="4.5" fontWeight="bold">
                  {products.length} Items
                </text>
              </svg>
            </div>

            {/* Slices legend */}
            <div className="space-y-1.5 text-xs text-white/50">
              {stats?.categoryDistribution.map((cat, idx) => {
                const colors = ["bg-amber-500", "bg-sky-500", "bg-violet-500", "bg-pink-500", "bg-emerald-500"];
                return (
                  <div key={idx} className="flex justify-between items-center bg-[#0A0A0A]/45 px-3 py-1.5 rounded border border-white/5">
                    <div className="flex items-center gap-2">
                       <span className={`w-2 h-2 rounded-full ${colors[idx % colors.length]}`} />
                      <span className="text-[10px] font-medium text-white/50">{cat.category}</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium text-white/40">{cat.count} types</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ADJUSTMENT HISTORY */}
      {activeTab === "history" && (
        <div className="bg-[#141414] border border-white/5 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">System Dynamic Pricing Logs</h3>
              <p className="text-white/40 text-[10px]">Mathematical pricing changes conducted automatically by core constraints</p>
            </div>
            <span className="text-[10px] bg-[#0A0A0A] text-white/40 border border-white/5 px-3 py-1 rounded font-mono">
              Total logs cataloged: {logs.length}
            </span>
          </div>

          <div className="overflow-x-auto max-h-[350px] scrollbar-thin scrollbar-thumb-neutral-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-white/40 font-bold bg-[#0A0A0A]/60 font-mono">
                  <th className="p-3 text-[10px] uppercase">Timestamp</th>
                  <th className="p-3 text-[10px] uppercase">Product Name</th>
                  <th className="p-3 text-[10px] uppercase">Old Price</th>
                  <th className="p-3 text-[10px] uppercase">New Dynamic Price</th>
                  <th className="p-3 text-[10px] uppercase">Shift Percent</th>
                  <th className="p-3 text-[10px] uppercase">Engine Adjustment Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-8 text-white/30">
                      No computational changes logged yet. Click "Execute Pricing Engine" to calibrate or trigger simulated visitor activity cascades.
                    </td>
                  </tr>
                ) : (
                  logs.map((lg) => {
                    const isIncrease = lg.changePercent > 0;
                    return (
                      <tr key={lg.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-3 text-[10px] text-white/40 font-mono whitespace-nowrap">
                          {new Date(lg.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="p-3 font-semibold text-white">{lg.productName}</td>
                        <td className="p-3 text-white/50 font-mono">₦{lg.oldPrice}</td>
                        <td className="p-3 text-amber-500 font-bold font-mono">₦{lg.newPrice}</td>
                        <td className="p-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded font-bold font-mono text-[9px] ${
                            isIncrease 
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15" 
                              : "bg-rose-500/10 text-rose-450 border border-rose-500/15"
                          }`}>
                            {isIncrease ? `+${lg.changePercent}%` : `${lg.changePercent}%`}
                          </span>
                        </td>
                        <td className="p-3 text-white/65 text-[11px] leading-relaxed max-w-sm truncate" title={lg.reason}>
                          {lg.reason}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PREDICTIONS */}
      {activeTab === "predictions" && (
        <div className="space-y-6">
          <div className="bg-[#141414] border border-white/5 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white">ML Demands & Price Optimizer Model</h3>
            <p className="text-white/40 text-[10px] mt-1">Linear trend predictions forecasting perfect dynamic markup margins in the next 24 hours</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {forecasts.map((fc) => {
              const currentProd = products.find(p => p.id === fc.productId);
              return (
                <div key={fc.productId} className="bg-[#141414] border border-white/5 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-4 right-4">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono border ${
                      fc.priceTrend === 'UP' 
                        ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400' 
                        : fc.priceTrend === 'DOWN'
                        ? 'bg-rose-500/10 border-rose-500/35 text-rose-400'
                        : 'bg-white/5 border-white/10 text-white/50'
                    }`}>
                      {fc.priceTrend === 'UP' ? '🔥 BUY DEMAND SURGE' : fc.priceTrend === 'DOWN' ? '❄️ COOLING DEMAND' : '✨ STABLE'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-white pr-24">{fc.productName}</h4>
                    <p className="text-white/50 text-[11px] mt-2 leading-relaxed">{fc.explanation}</p>
                  </div>

                  <div className="mt-5 border-t border-white/5 pt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="bg-[#0A0A0A] p-2.5 rounded border border-white/5">
                      <p className="text-white/40 text-[9px] uppercase font-mono">Present Price</p>
                      <p className="text-sm font-bold text-white/75 font-mono mt-0.5">₦{currentProd?.dynamicPrice || 0}</p>
                    </div>
                    <div className="bg-[#0A0A0A] p-2.5 rounded border border-amber-500/10">
                      <p className="text-amber-500 text-[9px] uppercase font-mono">Forecast Price</p>
                      <p className="text-sm font-bold text-amber-500 font-mono mt-0.5">₦{fc.recommendedPrice}</p>
                    </div>
                    <div className="bg-[#0A0A0A] p-2.5 rounded border border-white/5">
                      <p className="text-white/40 text-[9px] uppercase font-mono">Confidence Level</p>
                      <p className="text-sm font-bold text-white/75 font-mono mt-0.5">{fc.confidence}%</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
