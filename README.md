# ஐங்கரன் வெதுப்பகம் — INKARAN BAKERY POS & Sales System

Point-of-Sale, Dot-Matrix Customer Billing, and Daily / Monthly / Yearly Sales Analytics web application built for **Inkaran Bakery** (`Reg. No: VE/BR/REV/504`, Point Pedro Road, Kopay Junction, Tel: `0779352917`).

## Tech Stack & Structure

- **Frontend (`frontend/`)**: React + Vite (builds to `frontend/build/`), styled with the **Ivory & Espresso** palette (`#FAF7F2`, `#3B2A20`, `#9C7650`, `#E9E1D6`)
- **Backend (`backend/`)**: Node.js + Express.js + Mongoose
- **Database**: MongoDB Atlas (`inkaran_bakery`)

## Quick Start

1. **Start Backend API** (`http://localhost:5000`):
   ```powershell
   cd inkaran-bakery\backend
   npm install
   npm run seed   # Seeds 20 bakery products & 534 sample bills across 2024-2026
   npm start
   ```

2. **Start Frontend** (`http://localhost:5173`):
   ```powershell
   cd inkaran-bakery\frontend
   npm install
   npm run dev
   ```

## Dot-Matrix Printing Support

- Switchable **76mm Roll (42 Col)** (e.g., Epson TM-U220) and **Tractor Feed (80 Col)** (e.g., Epson LX-310 / LQ-310) receipt formats.
- Pure solid-black monospace `@media print` isolation (`window.print()`) plus `.TXT` raw export and clipboard copy.
