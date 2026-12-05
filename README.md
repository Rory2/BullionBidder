# TroyMelt

**TroyMelt** is a lightweight, mobile-first Progressive Web App (PWA) built for fast precious metals valuation, live auction bid discipline, and stack inventory tracking.

Designed as a zero-bloat, thumb-driven Heads-Up Display (HUD), it runs entirely in vanilla JavaScript with offline service-worker support—eliminating login walls, subscription fees, and manual spreadsheet math during live auctions.

---

## What TroyMelt Does

Tapping the **TroyMelt** header hallmark toggles seamlessly between two specialized modes:

### 1. Auction Mode (`AUCTION`)
Built for fast-paced online auctions (eBay, Whatnot, HiBid, r/Pmsforsale):
* **Reverse-Target Bid Math:** Enter your disciplined target price (`$/ozt`), toggle credit card cashback (`1%–5% CB`), and switch between **Per-Item** and **Combined** shipping (`⇄`) to see your exact maximum bid per item or roll.
* **Spot Offset Sync (`Use Spot ±%`):** Lock target bids to live spot or apply instant percentage offsets (`-10%` to `+20%`).
* **Roll & Tube Multipliers:** Tap the left rail on eligible U.S. coinage (dimes, quarters, halves, dollars) to instantly scale single coins into standard mint rolls or tubes.
* **Live Lot Grading (`Auction Calc`):** Long-press any row to enter a live ask/bid price and immediately grade the deal against both Live Spot and your disciplined Max Bid.
* **Multi-Lot Basket Accumulator:** Combine mixed silver and gold lots into a live basket to track cumulative troy ounces (`ozt`) and total max bid limits.

### 2. Stacker Mode (`STACK`)
Built for research, macro tracking, and portfolio tallying:
* **On-Demand PCGS Guides:** Long-press any coin or series row to open its corresponding **PCGS** reference guide for mintage figures, survival estimates, and key dates.
* **Unlocked Stack Basket Modal:** Open the basket as an interactive modal to inspect, jump to, duplicate, or remove items, view your `Ag`/`Au` ratio bar, and copy a formatted text summary.
* **12-Month TradingView Charts:** Long-press either the Silver (`Ag`) or Gold (`Au`) live spot price display to launch a 12-month TradingView market chart.

---

## Why It Is Useful

* **Zero Latency Under Pressure:** Built in ~42KB of vanilla JavaScript with no framework overhead—built to give you exact numbers when an auction timer has 10 seconds left.
* **True All-In Cost Discipline:** Automatically accounts for shipping splits, cashback rebates, fractional weights, and constitutional (`90%` / `40%` / `35%`) silver purity.
* **Installable & Offline-Ready:** Includes a complete `manifest.json` and Service Worker (`sw.js`) so you can pin **TroyMelt** directly to your iOS or Android home screen like a native app.
* **100% Client-Side Privacy:** No accounts, tracking, or external databases—your settings and active basket stay locally on your device.

---

## Getting Started

### Use the Live Web App
1. Open **[https://rory2.github.io/TroyMelt/](https://rory2.github.io/TroyMelt/)** in your mobile or desktop browser.
2. *(Optional)* **Install to Home Screen:**
   * **iOS (Safari):** Tap **Share** -> **Add to Home Screen**.
   * **Android (Chrome):** Tap **Menu (`⋮`)** -> **Install app** or **Add to Home screen**.

### Run Locally
Because **TroyMelt** is pure static HTML, CSS, and vanilla JS, no build step or package manager is required:

```bash
git clone https://github.com/rory2/TroyMelt.git
cd TroyMelt
# Serve with any static HTTP server (required for Service Worker & PWA features)
python3 -m http.server 8080
```
Then visit `http://localhost:8080` in your browser.

---

## Gesture Quick Reference

| Control / Target | Press (Tap) | Long-Press | Swipe |
| :--- | :--- | :--- | :--- |
| **TroyMelt Logo** | Toggle `AUCTION` ↔ `STACK` mode | Reset all fields & defaults | — |
| **Ag / Au Spot Pill** | — | Open 12m TradingView Chart | — |
| **Cash Back Pill (`CB`)** | Toggle cashback on/off | Open `1%–5%` cashback selector | — |
| **Use Spot ±%** | Snap target back to live spot | Open `-10%` to `+20%` offset grid | — |
| **Shipping Label (`⇄`)** | Toggle Per-Item vs. Combined | — | — |
| **Catalog Row** | Increment / select quantity | **Auction:** Grade live ask<br>**Stack:** Open PCGS guide | Adjust quantity |
| **Basket Row (Stack Modal)** | Jump to item in catalog | — | `←` Remove / Duplicate `→` |

*(For a full visual breakdown, see `TroyMelt_Complete_Field_Guide_v73.pdf` in the `/docs` folder.)*

---

## Help & Feedback

* **Documentation:** Check the visual **Complete Field Guide PDF** included in the repository for annotated screen walkthroughs.
* **Issues & Suggestions:** Found a bug, spot-feed hiccup, or missing coin weight/purity? Open an issue on the [GitHub Issues](https://github.com/rory2/TroyMelt/issues) page.

---

## Maintainer & Contributing

Maintained by **[@rory2](https://github.com/rory2)**.

Contributions, coin catalog additions (`bb-database.js`), and bug fixes are welcome:
1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/add-world-coins`).
3. Commit your changes and open a Pull Request.
