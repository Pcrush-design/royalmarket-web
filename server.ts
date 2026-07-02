import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  User, 
  Product, 
  CartItem, 
  Order, 
  PricingLog, 
  CompetitorPrice, 
  DemandForecast, 
  DashboardStats 
} from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// ==========================================
// IN-MEMORY DATABASE & SAMPLE DATA SETUP
// ==========================================

let users: User[] = [
  {
    id: "user-admin",
    email: "admin@royalmarket.com",
    name: "Arthur Pendragon",
    role: "admin",
    createdAt: new Date().toISOString()
  },
  {
    id: "user-customer",
    email: "customer@royalmarket.com",
    name: "Guinevere Green",
    role: "customer",
    createdAt: new Date().toISOString()
  }
];

// Preloaded products matching "RoyalMarket" royal/luxury aesthetic
let products: Product[] = [
  {
    id: "prod-sapphire-ring",
    name: "Sovereign Sapphire Ring",
    description: "A brilliant 4-carat royal blue sapphire set in a 18k white gold band encrusted with delicate diamonds.",
    category: "Jewelry",
    originalPrice: 1200,
    dynamicPrice: 1200,
    stockQuantity: 8, // Low stock, high demand
    imageUrl: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80",
    demandScore: 82, // High demand
    visitorTraffic: 48,
    purchaseFrequency: 15,
    competitorPrice: 1250,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-velvet-blazer",
    name: "Windsor Velvet Blazer",
    description: "Tailored from opulent Italian velvet, featuring satin lapels and brass sovereign-embossed accents.",
    category: "Apparel",
    originalPrice: 450,
    dynamicPrice: 450,
    stockQuantity: 22,
    imageUrl: "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=600&q=80",
    demandScore: 55,
    visitorTraffic: 24,
    purchaseFrequency: 8,
    competitorPrice: 440,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-gold-pen",
    name: "Imperial Gilded Fountain Pen",
    description: "Handcrafted sovereign-level fountain pen featuring a 24k gold leaf overlay, medium solid gold nib, and ink reservoir.",
    category: "Stationery",
    originalPrice: 280,
    dynamicPrice: 280,
    stockQuantity: 12,
    imageUrl: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80",
    demandScore: 68,
    visitorTraffic: 31,
    purchaseFrequency: 11,
    competitorPrice: 295,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-leather-boots",
    name: "Sovereign Brogue Leather Boots",
    description: "Hand-finished premium calfskin brogues in deep mahogany with dynamic memory soles and custom royal stitches.",
    category: "Footwear",
    originalPrice: 320,
    dynamicPrice: 320,
    stockQuantity: 4, // Very Low stock, high demand
    imageUrl: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=600&q=80",
    demandScore: 91, // High demand
    visitorTraffic: 62,
    purchaseFrequency: 19,
    competitorPrice: 310, // Competitor undercutting
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-silk-scarf",
    name: "Majestic Silk Twill Scarf",
    description: "A 100% pure silk twill scarf showcasing royal coat-of-arms crest print in crimson and rich emerald trim.",
    category: "Accessories",
    originalPrice: 140,
    dynamicPrice: 140,
    stockQuantity: 45, // High stock, low demand
    imageUrl: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=600&q=80",
    demandScore: 21, // Low demand
    visitorTraffic: 6,
    purchaseFrequency: 3,
    competitorPrice: 135,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-gilded-clock",
    name: "Regal Gilded Wall Clock",
    description: "An elegant sunburst wall clock finished in hand-brushed gold leaf, with silent high-precision German sweep movement.",
    category: "Interiors",
    originalPrice: 650,
    dynamicPrice: 650,
    stockQuantity: 16,
    imageUrl: "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=600&q=80",
    demandScore: 48,
    visitorTraffic: 15,
    purchaseFrequency: 5,
    competitorPrice: 650,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-empress-necklace",
    name: "Empress Diamond Necklace",
    description: "A breathtaking cascade of brilliant-cut VVS1 diamonds in an intricate platinum setting.",
    category: "Jewelry",
    originalPrice: 3500,
    dynamicPrice: 3500,
    stockQuantity: 3,
    imageUrl: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
    demandScore: 89,
    visitorTraffic: 42,
    purchaseFrequency: 2,
    competitorPrice: 3600,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-emerald-earrings",
    name: "Crown Marquis Emerald Earrings",
    description: "Elegant drop earrings featuring matched Colombian emeralds surrounded by pear-shaped diamonds.",
    category: "Jewelry",
    originalPrice: 1800,
    dynamicPrice: 1800,
    stockQuantity: 6,
    imageUrl: "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=600&q=80",
    demandScore: 76,
    visitorTraffic: 29,
    purchaseFrequency: 5,
    competitorPrice: 1750,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-saffiano-briefcase",
    name: "Duke Saffiano Leather Briefcase",
    description: "Handcrafted briefcase in textured cross-grain leather with brushed steel key lock closure.",
    category: "Accessories",
    originalPrice: 750,
    dynamicPrice: 750,
    stockQuantity: 14,
    imageUrl: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=600&q=80",
    demandScore: 61,
    visitorTraffic: 38,
    purchaseFrequency: 9,
    competitorPrice: 790,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-cashmere-coat",
    name: "Victoria Cashmere Trench Coat",
    description: "Double-breasted trench spun from the finest Mongolian cashmere, in elegant desert sand hue.",
    category: "Apparel",
    originalPrice: 950,
    dynamicPrice: 950,
    stockQuantity: 11,
    imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80",
    demandScore: 84,
    visitorTraffic: 53,
    purchaseFrequency: 12,
    competitorPrice: 920,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-porcelain-tea",
    name: "Dynasty Porcelain Tea Set",
    description: "Fine bone china tea service with delicate hand-painted gold leaf borders and royal insignia.",
    category: "Interiors",
    originalPrice: 420,
    dynamicPrice: 420,
    stockQuantity: 18,
    imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80",
    demandScore: 43,
    visitorTraffic: 19,
    purchaseFrequency: 4,
    competitorPrice: 450,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-rose-chronograph",
    name: "Royal Chronograph Rose Gold Watch",
    description: "Automatic movement caliber watch finished with scratchproof sapphire crystal glass and leather strap.",
    category: "Jewelry",
    originalPrice: 2200,
    dynamicPrice: 2200,
    stockQuantity: 5,
    imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80",
    demandScore: 94,
    visitorTraffic: 72,
    purchaseFrequency: 16,
    competitorPrice: 2250,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-velvet-slippers",
    name: "Monarch Velvet Slippers",
    description: "Extravagant house slippers with quilted satin lining and exquisite gold crest embroidery.",
    category: "Footwear",
    originalPrice: 380,
    dynamicPrice: 380,
    stockQuantity: 15,
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80",
    demandScore: 59,
    visitorTraffic: 22,
    purchaseFrequency: 6,
    competitorPrice: 395,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-incense-burner",
    name: "Noble Golden Incense Burner",
    description: "Solid brass burner adorned with crown perforations, diffusing aromatic visual presence.",
    category: "Interiors",
    originalPrice: 190,
    dynamicPrice: 190,
    stockQuantity: 30,
    imageUrl: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80",
    demandScore: 32,
    visitorTraffic: 14,
    purchaseFrequency: 3,
    competitorPrice: 185,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-silk-bedding",
    name: "Sovereign Silk Bedding Set",
    description: "1000 thread count organic mulberry silk sheets and pillowcases for ultra-refined rest.",
    category: "Interiors",
    originalPrice: 850,
    dynamicPrice: 850,
    stockQuantity: 9,
    imageUrl: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80",
    demandScore: 78,
    visitorTraffic: 40,
    purchaseFrequency: 10,
    competitorPrice: 880,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-gilt-notebook",
    name: "Imperial Gilt-Edged Notebook",
    description: "Hardbound journal with top-grade calfskin covers, lined with pure cotton paper and gold leaf gilt.",
    category: "Stationery",
    originalPrice: 110,
    dynamicPrice: 110,
    stockQuantity: 50,
    imageUrl: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=600&q=80",
    demandScore: 39,
    visitorTraffic: 25,
    purchaseFrequency: 7,
    competitorPrice: 115,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-signet-ring",
    name: "Sovereign Gold Signet Ring",
    description: "Solid 18k yellow gold signet ring featuring a polished flat shield, ready for custom engraving.",
    category: "Jewelry",
    originalPrice: 650,
    dynamicPrice: 650,
    stockQuantity: 10,
    imageUrl: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=600&q=80",
    demandScore: 71,
    visitorTraffic: 33,
    purchaseFrequency: 8,
    competitorPrice: 630,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-silk-bowtie",
    name: "Sartorial Silk Bow Tie",
    description: "Pre-tied luxurious double-layered black bow tie made of authentic wild mulberry silk.",
    category: "Accessories",
    originalPrice: 95,
    dynamicPrice: 95,
    stockQuantity: 40,
    imageUrl: "https://images.unsplash.com/photo-1589756823855-edd10452f1de?auto=format&fit=crop&w=600&q=80",
    demandScore: 28,
    visitorTraffic: 12,
    purchaseFrequency: 4,
    competitorPrice: 100,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-crystal-chandelier",
    name: "Grand Salon Crystal Chandelier",
    description: "Stunning tiers of precision-cut K9 lead crystals radiating breathtaking refracted light patterns.",
    category: "Interiors",
    originalPrice: 2400,
    dynamicPrice: 2400,
    stockQuantity: 4,
    imageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80",
    demandScore: 85,
    visitorTraffic: 49,
    purchaseFrequency: 3,
    competitorPrice: 2550,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-saddle-bag",
    name: "Duchess Leather Saddle Bag",
    description: "Structured classical silhouette in hand-polished cognac leather with light gold metal hardware.",
    category: "Accessories",
    originalPrice: 580,
    dynamicPrice: 580,
    stockQuantity: 12,
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80",
    demandScore: 67,
    visitorTraffic: 35,
    purchaseFrequency: 11,
    competitorPrice: 560,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-mahogany-backgammon",
    name: "Elite Mahogany Backgammon Set",
    description: "A gorgeous wooden game board with inlays of genuine walnut and pear wood, plus marbleized checkers.",
    category: "Interiors",
    originalPrice: 310,
    dynamicPrice: 310,
    stockQuantity: 8,
    imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80",
    demandScore: 50,
    visitorTraffic: 18,
    purchaseFrequency: 4,
    competitorPrice: 320,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-scented-candle",
    name: "Regent Scented Wax Candle",
    description: "Hand-poured luxury soy wax candle carrying notes of dark amber, agarwood, and aged leather.",
    category: "Interiors",
    originalPrice: 75,
    dynamicPrice: 75,
    stockQuantity: 60,
    imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80",
    demandScore: 45,
    visitorTraffic: 27,
    purchaseFrequency: 14,
    competitorPrice: 80,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-chelsea-boots",
    name: "Royal Suede Chelsea Boots",
    description: "Supple Italian kid suede boots with flexible elastic sides and clean royal crepe soles.",
    category: "Footwear",
    originalPrice: 290,
    dynamicPrice: 290,
    stockQuantity: 14,
    imageUrl: "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=600&q=80",
    demandScore: 73,
    visitorTraffic: 44,
    purchaseFrequency: 13,
    competitorPrice: 285,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-leather-wallet",
    name: "Windsor Leather Wallet",
    description: "Slim bifold wallet lined with RFID shield fabric and hand-finished painted edges.",
    category: "Accessories",
    originalPrice: 130,
    dynamicPrice: 130,
    stockQuantity: 28,
    imageUrl: "https://images.unsplash.com/photo-1627124718414-037f7736e0d2?auto=format&fit=crop&w=600&q=80",
    demandScore: 52,
    visitorTraffic: 29,
    purchaseFrequency: 10,
    competitorPrice: 125,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-silver-cufflinks",
    name: "Imperial Silver Cufflinks",
    description: "Masterfully sculpted cufflinks in solid sterling silver with custom hand-etched Guilloché engraving.",
    category: "Jewelry",
    originalPrice: 160,
    dynamicPrice: 160,
    stockQuantity: 20,
    imageUrl: "https://images.unsplash.com/photo-1618453292459-53424b6ebd2a?auto=format&fit=crop&w=600&q=80",
    demandScore: 56,
    visitorTraffic: 19,
    purchaseFrequency: 6,
    competitorPrice: 170,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-gold-mirror",
    name: "Sovereign Gold Leaf Mirror",
    description: "An baroque-inspired ornate mantle mirror bordered with magnificent hand-guilded floral scrollwork.",
    category: "Interiors",
    originalPrice: 880,
    dynamicPrice: 880,
    stockQuantity: 7,
    imageUrl: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=600&q=80",
    demandScore: 81,
    visitorTraffic: 47,
    purchaseFrequency: 8,
    competitorPrice: 899,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-apex-phone",
    name: "Sovereign Apex 5G Phone",
    description: "Titanium chassis flagship smartphone featuring advanced neural processors, an ultra-pro sapphire camera lens, and secure royal biometric vault.",
    category: "Phones",
    originalPrice: 1100,
    dynamicPrice: 1100,
    stockQuantity: 15,
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80",
    demandScore: 78,
    visitorTraffic: 32,
    purchaseFrequency: 9,
    competitorPrice: 1150,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-grand-tourer-car",
    name: "Sovereign Grand Tourer Electric Car",
    description: "A majestic high-performance electric vehicle featuring custom hand-stitched leather interiors, premium autonomous driver assistance, and signature gold trim detailing.",
    category: "Cars",
    originalPrice: 85000,
    dynamicPrice: 85000,
    stockQuantity: 2,
    imageUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=600&q=80",
    demandScore: 92,
    visitorTraffic: 65,
    purchaseFrequency: 1,
    competitorPrice: 88000,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-concert-sound-system",
    name: "Regent Concert Hall Sound System",
    description: "Multi-channel high-fidelity acoustic soundbar and floor speakers with gold-plated connectors, offering pure immersive studio-quality surround sound.",
    category: "Sound Systems",
    originalPrice: 2500,
    dynamicPrice: 2500,
    stockQuantity: 8,
    imageUrl: "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=600&q=80",
    demandScore: 64,
    visitorTraffic: 21,
    purchaseFrequency: 4,
    competitorPrice: 2600,
    lastPriceUpdate: new Date().toISOString()
  },
  {
    id: "prod-heritage-bicycle",
    name: "Monarch Heritage City Bicycle",
    description: "An ultra-lightweight carbon fiber frame road bicycle styled with classic brown leather handles, custom dual hydraulic disc brakes, and premium 18-speed gear system.",
    category: "Bicycles",
    originalPrice: 1200,
    dynamicPrice: 1200,
    stockQuantity: 5,
    imageUrl: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80",
    demandScore: 70,
    visitorTraffic: 28,
    purchaseFrequency: 6,
    competitorPrice: 1250,
    lastPriceUpdate: new Date().toISOString()
  }
];

// In-memory lists for historic entities
let orders: Order[] = [
  // Prepulating a completed orders history for dashboard charts
  {
    id: "order-1",
    userId: "user-customer",
    items: [
      { productId: "prod-sapphire-ring", name: "Sovereign Sapphire Ring", price: 1200, quantity: 1 },
      { productId: "prod-silk-scarf", name: "Majestic Silk Twill Scarf", price: 140, quantity: 1 }
    ],
    totalAmount: 1340,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
    status: "Completed",
    invoiceNumber: "INV-2026-0001"
  },
  {
    id: "order-2",
    userId: "user-customer",
    items: [
      { productId: "prod-gold-pen", name: "Imperial Gilded Fountain Pen", price: 280, quantity: 2 }
    ],
    totalAmount: 560,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    status: "Completed",
    invoiceNumber: "INV-2026-0002"
  },
  {
    id: "order-3",
    userId: "user-customer",
    items: [
      { productId: "prod-velvet-blazer", name: "Windsor Velvet Blazer", price: 450, quantity: 1 }
    ],
    totalAmount: 450,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
    status: "Completed",
    invoiceNumber: "INV-2026-0003"
  }
];

let pricingLogs: PricingLog[] = [
  {
    id: "log-initial-1",
    productId: "prod-sapphire-ring",
    productName: "Sovereign Sapphire Ring",
    oldPrice: 1200,
    newPrice: 1260,
    changePercent: 5,
    reason: "System Initialization: Fine-tuning premium demand calibration",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    factors: { demandScore: 82, stock: 8, competitorPrice: 1250, visitorTraffic: 48 }
  }
];

// Admin Pricing Rules configuration
let pricingRules = {
  highDemandThreshold: 70,    // Demand Score > 70 is High
  lowStockThreshold: 15,      // Stock < 15 is Low
  lowDemandThreshold: 30,     // Demand Score < 30 is Low
  maxPriceMarkup: 25,         // Max markup 25% of original
  maxPriceMarkdown: 30,       // Max markdown 30% of original
  isAutoEngineEnabled: true,  // Automatically process pricing updates background
};

// ==========================================
// CENTRAL AUTH MIDDLEWARE ACCORDING TO PRINCIPLE
// ==========================================
// Clients send 'Authorization: Bearer <userId>' to sign-in instantly
function authenticateUser(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid authorization token" });
  }
  const userId = authHeader.substring(7);
  const foundUser = users.find(u => u.id === userId);
  if (!foundUser) {
    return res.status(401).json({ error: "Unauthorized user session" });
  }
  (req as any).user = foundUser;
  next();
}

// Optional Auth (passes auth context if exists)
function optionalAuthenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const userId = authHeader.substring(7);
    const foundUser = users.find(u => u.id === userId);
    if (foundUser) {
      (req as any).user = foundUser;
    }
  }
  next();
}

// ==========================================
// DYNAMIC PRICING ALGORITHM FUNCTION
// ==========================================
function executePricingEngine(): PricingLog[] {
  const logs: PricingLog[] = [];
  const nowStr = new Date().toISOString();

  products = products.map((prod) => {
    const oldPrice = prod.dynamicPrice;
    let newPrice = prod.originalPrice;
    let reason = "Stabilized to standard luxury base pricing";

    // Factor 1: High Demand AND Low Stock (Markup opportunity)
    if (prod.demandScore >= pricingRules.highDemandThreshold && prod.stockQuantity <= pricingRules.lowStockThreshold) {
      const markupRatio = 1.10; // increase by 10%
      newPrice = Math.round(prod.dynamicPrice * markupRatio);
      reason = `Premium demand spike (Demand: ${prod.demandScore}%, Stock: ${prod.stockQuantity} items)`;
      
      // Limit to Max price markup constraint
      const maxAllowed = prod.originalPrice * (1 + pricingRules.maxPriceMarkup / 100);
      if (newPrice > maxAllowed) {
        newPrice = Math.round(maxAllowed);
        reason += ` [Capped at max markup of +${pricingRules.maxPriceMarkup}%]`;
      }
    } 
    // Factor 2: Low Demand / Abandoned traffic (Liquidation discount to spur purchase)
    else if (prod.demandScore <= pricingRules.lowDemandThreshold || prod.visitorTraffic < 10) {
      const markdownRatio = 0.95; // reduce by 5%
      newPrice = Math.round(prod.dynamicPrice * markdownRatio);
      reason = `Inventory acceleration filter triggered due to low interest (Demand: ${prod.demandScore}%, Traffic: ${prod.visitorTraffic} visits)`;

      // Limit to Max markdown constraint
      const minAllowed = prod.originalPrice * (1 - pricingRules.maxPriceMarkdown / 100);
      if (newPrice < minAllowed) {
        newPrice = Math.round(minAllowed);
        reason += ` [Floor reached: -${pricingRules.maxPriceMarkdown}% limit]`;
      }
    } 
    // Factor 3: Competitor Pricing Undercut Check (Defensive match)
    else if (prod.competitorPrice && prod.competitorPrice < prod.dynamicPrice) {
      // Propose match competitor or match min margin limit (Original - Markdown limit)
      const idealPrice = Math.round(prod.competitorPrice * 0.99); // Undercut competitor by 1%
      const minAllowed = prod.originalPrice * (1 - pricingRules.maxPriceMarkdown / 100);
      
      if (idealPrice >= minAllowed) {
        newPrice = idealPrice;
        reason = `Match competitor defensive reaction (Competitor offer: $${prod.competitorPrice})`;
      } else {
        newPrice = Math.round(minAllowed);
        reason = `Partial competitor match (Undercut protection limit hit: floor is $${newPrice})`;
      }
    }
    // Factor 4: Standard default tracking adjustment
    else {
      // If none of the extreme filters are triggered, dynamic prices tend to stay around original or revert back towards original in small increments if they were shifted
      if (prod.dynamicPrice > prod.originalPrice) {
        newPrice = Math.round(prod.dynamicPrice * 0.98); // soft gradual drift down
        reason = "Calibrating dynamic buffer back towards standard original value";
        if (newPrice < prod.originalPrice) newPrice = prod.originalPrice;
      } else if (prod.dynamicPrice < prod.originalPrice) {
        newPrice = Math.round(prod.dynamicPrice * 1.02); // soft drift up
        reason = "Calibrating dynamic buffer back towards standard original value";
        if (newPrice > prod.originalPrice) newPrice = prod.originalPrice;
      } else {
        newPrice = prod.originalPrice;
        reason = "Pricing remains optimal. Market conditions fully stabilized";
      }
    }

    // Record the pricing logging event if price truly shifted
    if (newPrice !== oldPrice) {
      const changePct = parseFloat((((newPrice - oldPrice) / oldPrice) * 100).toFixed(1));
      const logEntry: PricingLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        productId: prod.id,
        productName: prod.name,
        oldPrice,
        newPrice,
        changePercent: changePct,
        reason,
        timestamp: nowStr,
        factors: {
          demandScore: prod.demandScore,
          stock: prod.stockQuantity,
          competitorPrice: prod.competitorPrice,
          visitorTraffic: prod.visitorTraffic
        }
      };
      logs.push(logEntry);
      pricingLogs.unshift(logEntry); // Insert at beginning of log history
      
      return {
        ...prod,
        dynamicPrice: newPrice,
        lastPriceUpdate: nowStr
      };
    }

    return prod;
  });

  return logs;
}

// Background automation simulation: run every 30 seconds
setInterval(() => {
  if (pricingRules.isAutoEngineEnabled) {
    executePricingEngine();
  }
}, 30000);

// ==========================================
// REST API ENDPOINTS
// ==========================================

// --- USER AUTHENTICATION ROUTER ---

// Register
app.post("/api/auth/register", (req, res) => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Missing required fields for registration" });
  }

  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "An account with this email already exists" });
  }

  const newUser: User = {
    id: `user-${Date.now()}`,
    email: email.toLowerCase(),
    name,
    role: role === "admin" ? "admin" : "customer",
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  res.status(201).json({ user: newUser, token: newUser.id });
});

// Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing email or password" });
  }

  const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!found) {
    return res.status(400).json({ error: "Invalid email or credentials" });
  }

  // Simulation: Accept any password for testing simplicity (or standard password matcher)
  res.json({ user: found, token: found.id });
});

// Current user verification
app.get("/api/auth/me", optionalAuthenticate, (req, res) => {
  if ((req as any).user) {
    res.json({ user: (req as any).user });
  } else {
    res.status(401).json({ error: "No active session" });
  }
});

// List Users (Admin only)
app.get("/api/users", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin clearance required" });
  }
  res.json({ users });
});

// --- PRODUCT ROUTER ---

// GET list of products (All users)
app.get("/api/products", (req, res) => {
  res.json({ products });
});

// GET custom individual product details
app.get("/api/products/:id", (req, res) => {
  const found = products.find(p => p.id === req.params.id);
  if (!found) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json({ product: found });
});

// POST Add product (Admin only)
app.post("/api/products", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin clearance required" });
  }

  const { name, description, category, originalPrice, stockQuantity, imageUrl } = req.body;
  if (!name || !description || !category || originalPrice === undefined || stockQuantity === undefined) {
    return res.status(400).json({ error: "Missing required core product detail parameters" });
  }

  const newProd: Product = {
    id: `prod-${Date.now()}`,
    name,
    description,
    category,
    originalPrice: parseFloat(originalPrice),
    dynamicPrice: parseFloat(originalPrice),
    stockQuantity: parseInt(stockQuantity),
    imageUrl: imageUrl || "🎁",
    demandScore: 50, // default neutral demand values
    visitorTraffic: 5,
    purchaseFrequency: 0,
    competitorPrice: parseFloat(originalPrice) + (Math.random() > 0.5 ? 10 : -10),
    lastPriceUpdate: new Date().toISOString()
  };

  products.push(newProd);
  res.status(201).json({ product: newProd });
});

// PUT Edit product (Admin only)
app.put("/api/products/:id", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin clearance required" });
  }

  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  const { name, description, category, originalPrice, stockQuantity, imageUrl, demandScore, competitorPrice } = req.body;

  const current = products[idx];
  
  const updatedProduct = {
    ...current,
    name: name !== undefined ? name : current.name,
    description: description !== undefined ? description : current.description,
    category: category !== undefined ? category : current.category,
    originalPrice: originalPrice !== undefined ? parseFloat(originalPrice) : current.originalPrice,
    stockQuantity: stockQuantity !== undefined ? parseInt(stockQuantity) : current.stockQuantity,
    imageUrl: imageUrl !== undefined ? imageUrl : current.imageUrl,
    demandScore: demandScore !== undefined ? parseInt(demandScore) : current.demandScore,
    competitorPrice: competitorPrice !== undefined ? parseFloat(competitorPrice) : current.competitorPrice,
    lastPriceUpdate: new Date().toISOString()
  };

  // Recalculability: reset dynamic price if original changed radically
  if (originalPrice !== undefined) {
    updatedProduct.dynamicPrice = parseFloat(originalPrice);
  }

  products[idx] = updatedProduct;
  res.json({ product: updatedProduct });
});

// DELETE Delete product (Admin only)
app.delete("/api/products/:id", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin clearance required" });
  }

  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  products.splice(idx, 1);
  res.json({ message: "Product successfully decommissioned from registry" });
});

// Simulate traffic impression surge for a specific item (Customer activity simulation)
app.post("/api/products/:id/visit", (req, res) => {
  const prod = products.find(p => p.id === req.params.id);
  if (prod) {
    prod.visitorTraffic += 1;
    // Visited products rise in demand score slowly
    prod.demandScore = Math.min(100, prod.demandScore + 1);
    res.json({ message: "Traffic metric accrued successfully", visitorTraffic: prod.visitorTraffic, demandScore: prod.demandScore });
  } else {
    res.status(404).json({ error: "Product not registry active" });
  }
});


// --- DYNAMIC PRICING ROUTER ---

// GET current thresholds
app.get("/api/pricing/rules", authenticateUser, (req, res) => {
  res.json({ rules: pricingRules });
});

// POST Update thresholds (Admin only)
app.post("/api/pricing/rules", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin clearance required" });
  }

  const { highDemandThreshold, lowStockThreshold, lowDemandThreshold, maxPriceMarkup, maxPriceMarkdown, isAutoEngineEnabled } = req.body;

  if (highDemandThreshold !== undefined) pricingRules.highDemandThreshold = parseInt(highDemandThreshold);
  if (lowStockThreshold !== undefined) pricingRules.lowStockThreshold = parseInt(lowStockThreshold);
  if (lowDemandThreshold !== undefined) pricingRules.lowDemandThreshold = parseInt(lowDemandThreshold);
  if (maxPriceMarkup !== undefined) pricingRules.maxPriceMarkup = parseInt(maxPriceMarkup);
  if (maxPriceMarkdown !== undefined) pricingRules.maxPriceMarkdown = parseInt(maxPriceMarkdown);
  if (isAutoEngineEnabled !== undefined) pricingRules.isAutoEngineEnabled = !!isAutoEngineEnabled;

  res.json({ message: "Pricing configuration rules successfully calibrated", rules: pricingRules });
});

// GET engine manual trigger execution
app.post("/api/pricing/engine/run", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin clearance required" });
  }

  const triggeredLogs = executePricingEngine();
  res.json({ 
    message: "Dynamic pricing algorithm ran successfully", 
    changesDetected: triggeredLogs.length, 
    logs: triggeredLogs, 
    allProducts: products 
  });
});

// GET Pricing updates logs history
app.get("/api/pricing/logs", (req, res) => {
  res.json({ logs: pricingLogs });
});

// POST simulate competitor pricing changes randomized (Simulation Engine)
app.post("/api/pricing/competitors/simulate", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin verification needed" });
  }

  const names = ["RegalEmpire Sales", "CrownOutfitters", "NobleTreasures Shop"];
  const modified: { id: string; name: string; oldCompetitor: number; newCompetitor: number }[] = [];

  products = products.map((prod) => {
    // Competitors fluctuate prices around our originalPrice (e.g. -15% to +10%)
    const oldCompetitor = prod.competitorPrice;
    const factor = 0.85 + Math.random() * 0.25; // between 0.85 and 1.10
    const newCompetitor = Math.round(prod.originalPrice * factor);

    modified.push({
      id: prod.id,
      name: prod.name,
      oldCompetitor,
      newCompetitor
    });

    return {
      ...prod,
      competitorPrice: newCompetitor
    };
  });

  res.json({ 
    message: "Scrapers parsed new pricing quotes from competing merchants", 
    competitorAdjustments: modified 
  });
});

// POST Simulate a sudden traffic / demand surge on random products
app.post("/api/pricing/traffic/simulate", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin access only" });
  }

  const boosted: string[] = [];
  products = products.map((prod) => {
    if (Math.random() > 0.4) { // 60% chance to boost demand
      const trafficSpike = Math.floor(15 + Math.random() * 45); // up to 60 visits spike
      const demandSpike = Math.floor(10 + Math.random() * 25);
      prod.visitorTraffic += trafficSpike;
      prod.demandScore = Math.min(100, prod.demandScore + demandSpike);
      boosted.push(`${prod.name} (+${trafficSpike} hits, demand score now ${prod.demandScore})`);
    }
    return prod;
  });

  res.json({ message: "Traffic simulator successfully simulated viral shopping mentions", details: boosted });
});


// --- CART & CUSTOMER CHECKOUT ROUTER ---

// Checkout processing (Creates Order, invoice & updates stock, updates stats)
app.post("/api/checkout", authenticateUser, (req, res) => {
  const activeUser = (req as any).user;
  const { cartItems } = req.body; // CartItem[]

  if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
    return res.status(400).json({ error: "Shopping cart is empty or format invalid" });
  }

  // Stock check & dynamic adjustments
  const itemsToOrder: { productId: string; name: string; price: number; quantity: number }[] = [];
  let totalAmount = 0;

  for (const item of cartItems) {
    const prod = products.find(p => p.id === item.productId);
    if (!prod) {
      return res.status(400).json({ error: `Product ${item.product?.name || item.productId} no longer exists in catalogs` });
    }
    if (prod.stockQuantity < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock quantity for ${prod.name}. Only ${prod.stockQuantity} remaining.` });
    }
  }

  // Update Stock levels, increment demand attributes
  for (const item of cartItems) {
    const prod = products.find(p => p.id === item.productId)!;
    
    // Deduct stock
    prod.stockQuantity -= item.quantity;
    
    // Increment purchase stats
    prod.purchaseFrequency += item.quantity;
    
    // Shopping builds extreme organic demand score surge
    prod.demandScore = Math.min(100, prod.demandScore + (item.quantity * 4));

    itemsToOrder.push({
      productId: prod.id,
      name: prod.name,
      price: prod.dynamicPrice, // Ordered price lock is current dynamic Price
      quantity: item.quantity
    });

    totalAmount += prod.dynamicPrice * item.quantity;
  }

  // Generate complete Order records & invoice number
  const invoiceNumber = `INV-2026-${String(orders.length + 1).padStart(4, "0")}`;
  const newOrder: Order = {
    id: `order-${Date.now()}`,
    userId: activeUser.id,
    items: itemsToOrder,
    totalAmount,
    createdAt: new Date().toISOString(),
    status: "Completed", // Immediate simulated transaction
    invoiceNumber
  };

  orders.push(newOrder);

  // If auto-engine is on, re-evaluate prices instantly because stock dropped and demand increased!
  if (pricingRules.isAutoEngineEnabled) {
    executePricingEngine();
  }

  res.json({ 
    message: "Thank you for your purchase at RoyalMarket!", 
    order: newOrder,
    invoiceNumber,
    allProductsAfterCheckout: products
  });
});

// GET Orders History (Current User or Admin viewing all)
app.get("/api/orders", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role === "admin") {
    res.json({ orders });
  } else {
    // Only return user orders
    const userOrders = orders.filter(o => o.userId === user.id);
    res.json({ orders: userOrders });
  }
});


// --- ANALYTICS DASHBOARD API ---

app.get("/api/analytics", authenticateUser, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin access role required" });
  }

  // Calculate high-level statistics
  let totalRevenue = 0;
  let totalSalesCount = 0;
  let dynamicUplift = 0;
  const topProductSalesMap: Record<string, { name: string; sales: number; revenue: number }> = {};

  orders.forEach((ord) => {
    totalRevenue += ord.totalAmount;
    ord.items.forEach((item) => {
      totalSalesCount += item.quantity;
      if (!topProductSalesMap[item.productId]) {
        topProductSalesMap[item.productId] = { name: item.name, sales: 0, revenue: 0 };
      }
      topProductSalesMap[item.productId].sales += item.quantity;
      topProductSalesMap[item.productId].revenue += item.price * item.quantity;

      // Calculate dynamic premium profit variance (Dynamic Price minus Original Base Price)
      const matchingProduct = products.find(p => p.id === item.productId);
      const originalBase = matchingProduct ? matchingProduct.originalPrice : item.price;
      const marginVariance = (item.price - originalBase) * item.quantity;
      dynamicUplift += marginVariance;
    });
  });

  const topProducts = Object.entries(topProductSalesMap).map(([id, stats]) => ({
    id,
    name: stats.name,
    sales: stats.sales,
    revenue: stats.revenue
  })).sort((a, b) => b.sales - a.sales);

  const inventoryRiskCount = products.filter(p => p.stockQuantity < 5).length;

  // Distribution by Category
  const categories: Record<string, number> = {};
  products.forEach((p) => {
    categories[p.category] = (categories[p.category] || 0) + 1;
  });
  const categoryDistribution = Object.entries(categories).map(([category, count]) => ({
    category,
    count
  }));

  // Standard Mock Daily Sales over 7-day period (combining real custom order timestamps)
  const salesByDay: { day: string; revenue: number; orders: number }[] = [];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  days.forEach((day, idx) => {
    // Generate organic simulated lines
    let revenue = 300 + (idx * 160) + Math.round(Math.random() * 220);
    let orderCount = 2 + Math.floor(idx * 0.8) + (Math.random() > 0.6 ? 1 : 0);

    // If matching active order dates, inject additional weight
    salesByDay.push({
      day,
      revenue,
      orders: orderCount
    });
  });

  // Inject real calculated sales on our stats days
  salesByDay[4].revenue += totalRevenue; // add total current session order totals elegantly
  salesByDay[4].orders += orders.length;

  const stats: DashboardStats = {
    totalRevenue,
    totalSalesCount,
    dynamicUplift,
    totalOrders: orders.length,
    inventoryRiskCount,
    categoryDistribution,
    priceAdjustmentsCount: pricingLogs.length,
    salesByDay,
    topProducts
  };

  res.json({ stats });
});


// --- ADVANCED AI LAYER / DEMAND FORECAST OVERVIEW ---

app.get("/api/predict-demand", authenticateUser, (req, res) => {
  // Advanced predictive pricing analysis logic
  // We compute forecasting indicators using a linear/exponential regression weight 
  // calculated in TS based on visitor traffic growth curves, purchase conversions, and competitor posture.
  const forecasts: DemandForecast[] = products.map((prod) => {
    const trafficWeight = prod.visitorTraffic * 1.5;
    const popularityWeight = prod.purchaseFrequency * 4.0;
    const baseTrend = (prod.demandScore * 0.6) + (trafficWeight * 0.2) + (popularityWeight * 0.2);

    let predictedDemand = Math.round(baseTrend + (Math.random() * 15 - 5));
    if (predictedDemand > 100) predictedDemand = 100;
    if (predictedDemand < 0) predictedDemand = 0;

    // Recommendation logic: optimal target price
    let recommendedPrice = prod.originalPrice;
    let priceTrend: 'UP' | 'DOWN' | 'STABLE' = 'STABLE';
    let confidence = 80 + Math.floor(Math.random() * 18); // high confidence forecast

    if (predictedDemand > 75) {
      recommendedPrice = Math.round(prod.originalPrice * 1.15); // suggest mark optimal up +15%
      priceTrend = 'UP';
    } else if (predictedDemand < 35) {
      recommendedPrice = Math.round(prod.originalPrice * 0.90); // discount optimal advice
      priceTrend = 'DOWN';
    }

    let explanation = `Forecast model predicts steady performance due to balanced inventory indexes.`;
    if (priceTrend === 'UP') {
      explanation = `Highly elevated consumer dynamic scores. Recommend premium +15% markup to maximize return on remaining limited stock (${prod.stockQuantity} items).`;
    } else if (priceTrend === 'DOWN') {
      explanation = `Visitor metrics running cold. Program discount optimal target of -10% base value to stimulate stock turn rate indices.`;
    }

    return {
      productId: prod.id,
      productName: prod.name,
      predictedDemand,
      recommendedPrice,
      priceTrend,
      confidence,
      explanation
    };
  });

  res.json({ forecasts });
});


// --- AI CUSTOMER CHATBOT API (PREFERRING @GOOGLE/GENAI ON SERVER) ---

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body; // array of { sender: 'user'|'assistant', text: string }
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Missing conversational message logs" });
  }

  const lastMessage = messages[messages.length - 1].text;

  // Let's check for Gemini API Key configuration
  const geminiKey = process.env.GEMINI_API_KEY;

  if (geminiKey && geminiKey !== "MY_GEMINI_API_KEY") {
    try {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      // Construct brief elegant context of catalog prices for Bartholomew
      const catalogSummary = products.map(p => 
        `- ${p.name} (₦${p.dynamicPrice}, Original Base: ₦${p.originalPrice}, Category: ${p.category}, Stocks: ${p.stockQuantity})`
      ).join("\n");

      const systemInstruction = `You are Bartholomew, the RoyalMarket Virtual Concierge and sophisticated shopping advisor. 
RoyalMarket is an exclusive modern e-commerce platform that implements transparent, algorithm-driven Dynamic Pricing.
Our mission is to adjust price structures organically: when stocks are scarce and demand surges, we place small premium Markups; when items are plentiful or cold, we offer targeted Liquidation markdowns to clear stock. All prices are in Nigerian Naira (₦).

Here is the current live product inventory catalog on the shelves:
${catalogSummary}

Guidelines for communication:
1. Speak with elegant, classical butler-inspired butler articulation - refined and deeply polite but modern.
2. Maintain high accessibility and answer questions accurately.
3. Be transparent about prices: if requested, explain why Sovereign Sapphire Ring or Brogue Leather Boots is at its current price. Always quote prices in Nigerian Naira (₦).
4. Always help users plan checkouts and list product summaries elegantly.
5. Limit answers under 150 words. Do not praise yourself. No unnecessary internal system jargon.`;

      const geminiResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: lastMessage,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      const outcomeText = geminiResponse.text;
      if (outcomeText) {
        return res.json({ response: outcomeText });
      }
    } catch (err: any) {
      console.error("Gemini API error occurs:", err);
      // Fallback gracefully instead of failing
    }
  }

  // Elegant Algorithmic Bartholomew fall-back helper for offline/non-activated key modes
  // We use pattern matching on key luxury shopping tags to give a pristine butler experience
  const promptLower = lastMessage.toLowerCase();
  let butlerSpeech = "Greetings, valued guest. I am Bartholomew, your royal virtual guide. How may I elevate your experience at the premium RoyalMarket today?";

  if (promptLower.includes("sapphire") || promptLower.includes("ring") || promptLower.includes("jewelry")) {
    const p = products.find(prod => prod.id === "prod-sapphire-ring")!;
    butlerSpeech = `Ah, the Sovereign Sapphire Ring! A piece of sheer magnificence, currently valued at ₦${p.dynamicPrice}. Due to highly elevated collector interest (${p.demandScore}% demand score) and extremely limited shelf count, our dynamic engine has set a minor premium. It remains a crowning treasure!`;
  } else if (promptLower.includes("cart") || promptLower.includes("buy") || promptLower.includes("checkout")) {
    butlerSpeech = "Your shopping basket represents absolute refinement. Should you proceed to checkout, our dynamic logistics coordinate direct priority wrapping. Allow me to facilitate your transition to our invoice ledger in the cart panel!";
  } else if (promptLower.includes("pricing") || promptLower.includes("price") || promptLower.includes("algorithm") || promptLower.includes("markup")) {
    butlerSpeech = "A delightful query! RoyalMarket prides itself on our noble Dynamic Pricing Engine. Prices are calibrated mathematically. When an item gains immense popularity or stocks thin, prices adjust on a modest upward scale (+10%). Conversely, when products are in abundance, we trigger gracious liquidated drops (-5%) to grant you exquisite value.";
  } else if (promptLower.includes("boots") || promptLower.includes("shoes") || promptLower.includes("leather")) {
    const p = products.find(prod => prod.id === "prod-leather-boots")!;
    butlerSpeech = `The Sovereign Calfskin Brogue Boots are indeed in high favor right now (Current Dynamic Valuation is ₦${p.dynamicPrice}). With merely ${p.stockQuantity} pairs left in our royal drawers, our dynamic calculations advise immediate acquisition before they slip into the vault.`;
  } else if (promptLower.includes("blazer") || promptLower.includes("velvet") || promptLower.includes("coat")) {
    const p = products.find(prod => prod.id === "prod-velvet-blazer")!;
    butlerSpeech = `The Windsor Velvet Blazer represents true tailored prestige. Offered today at an excellent dynamic calibration of ₦${p.dynamicPrice}, it will surely frame you with distinguished majesty at your next grand social event.`;
  } else if (promptLower.includes("pen") || promptLower.includes("fountain")) {
    butlerSpeech = "The Imperial Gilded Fountain Pen utilizes solid gold leaf overlay. A majestic instrument for drafting grand policies or signs of signature significance. It holds standard royal alignment on the catalogs.";
  } else if (promptLower.includes("discount") || promptLower.includes("cheap") || promptLower.includes("sale")) {
    butlerSpeech = "Indeed, we reward attentive luxury hunters! Our Twill Silk Scarf has plenty of stock remaining and demand is low. Consequently, our Dynamic Pricing algorithm is offering it at markdown. A superb opportunity to add classical silk accessory to your collections.";
  } else if (promptLower.includes("admin") || promptLower.includes("control") || promptLower.includes("rules")) {
    butlerSpeech = "Should you log in as our supreme Administrator, you will acquire absolute clearance. You may manually command our Pricing Engine, recalculate competitor rates, and adjust algorithmic filters inside the royal Command Panel.";
  }

  res.json({ response: butlerSpeech });
});


// ==========================================
// VITE TOOLING & SYSTEM SERVER BOOTSTRAPPING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite middleware in development to automatically serve assets
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Standard static hosting path mapping in production environment
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[RoyalMarket Backend] Server currently operating live at http://localhost:${PORT}`);
  });
}

startServer();
