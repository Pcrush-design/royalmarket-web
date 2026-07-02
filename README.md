# RoyalMarket 👑

A premium, highly interactive e-commerce platform featuring an algorithm-driven **Dynamic Pricing Engine**, an integrated **Shopping Concierge (Bartholomew)** powered by Gemini, and real-time simulator panels for both customers and administrators.

This repository is optimized for quick local setup, development, and execution directly inside **VS Code**.

---

## 🚀 Getting Started (VS Code Local Setup)

To get RoyalMarket running on your local machine using VS Code, follow these steps:

### 1. Prerequisites
Ensure you have **Node.js** (v18 or higher recommended) and **npm** installed on your system.
- Download Node.js: [nodejs.org](https://nodejs.org)

### 2. Open the Project in VS Code
1. Export/download the project ZIP file from the AI Studio settings menu.
2. Extract the archive.
3. Open **VS Code**.
4. Go to `File > Open Folder...` and select the extracted project directory.

### 3. Install Dependencies
Open your integrated terminal in VS Code (`Ctrl + \`` or `Cmd + \``) and run:
```bash
npm install
```

### 4. Configure Environment Variables
1. Duplicate the `.env.example` file and rename the copy to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open the new `.env` file in VS Code and fill in your **Gemini API Key**:
   ```env
   GEMINI_API_KEY="your_actual_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```
   *Note: If no API key is set, the application will gracefully fall back to Bartholomew's offline rule-based concierge mode.*

### 5. Launch the Development Server
Start the full-stack server (Vite + Express backend running via `tsx`):
```bash
npm run dev
```
Once started, open your web browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🛠️ Project Scripts

You can run the following commands in your VS Code terminal:

| Script | Command | Description |
| :--- | :--- | :--- |
| **Development** | `npm run dev` | Boots the Express server on port 3000 and serves Vite frontend with Hot Module Replacement enabled. |
| **Build** | `npm run build` | Compiles the React frontend into `dist/` and bundles `server.ts` into a fast, single CJS file (`dist/server.cjs`). |
| **Start Production** | `npm run start` | Runs the compiled production-ready server from `dist/server.cjs`. |
| **Type Check** | `npm run lint` | Runs the TypeScript compiler (`tsc --noEmit`) to verify strict typing. |
| **Clean** | `npm run clean` | Cleans up built artifacts and output directories. |

---

## 📂 Project Directory Structure

```text
├── src/
│   ├── components/
│   │   ├── AdminDashboard.tsx      # Admin metrics, rules, and manual recalculation sliders
│   │   ├── CustomerCatalog.tsx     # Modern grid showcasing products with animated cart drawers
│   │   ├── ProductManagement.tsx   # Catalog management, inventory editing, and base price setters
│   │   └── ShoppingConcierge.tsx   # Interactive chat interface with Bartholomew
│   ├── App.tsx                     # Main layout, routing, and user context managers
│   ├── types.ts                    # Global TypeScript interfaces (User, Product, CartItem, Orders)
│   ├── main.tsx                    # React client-side entry-point
│   └── index.css                   # Custom global CSS with Tailwind 4.0 configuration
├── server.ts                       # Express backend proxy hosting dynamic pricing and chatbot endpoints
├── package.json                    # Dependencies, configurations, and build tasks
├── tsconfig.json                   # Strict TypeScript compiler rules
├── vite.config.ts                  # Vite engine configuration
└── .env.example                    # Sample environment variables template
```

---

## ✨ Features Implemented
- **Dynamic Pricing Engine**: Watch prices automatically fluctuate based on stock quantities, visitor page hits, dynamic demand metrics, and competitor checks.
- **Premium Products catalog**: Complete with high-end sovereign items including luxury phones, electric cars, sound systems, and bicycles.
- **Bartholomew AI Concierge**: Advanced chat panel running server-side with Google GenAI.
- **Unified Dual-Mode Panel**: Seamlessly switch between the Customer Catalog and the Admin Controller Panel.
