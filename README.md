# TroyMelt (`AUCTION` | `STACK`)

[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-blue.svg)](https://polyformproject.org/licenses/noncommercial/1.0.0)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable-gold.svg)](https://rory2.github.io/TroyMelt/)

**TroyMelt** is a lightweight, zero-latency, mobile-first Progressive Web App (PWA) built for precious metals buyers, auction hunters, and stackers. Tapping the top hallmark logo seamlessly flips the entire terminal between **Auction Mode** (`AUCTION`) and **Stacker Mode** (`STACK`).

---

## What the Project Does

* **Dual-Mode Terminal (`AUCTION` ↔ `STACK`):**
  * **Auction Mode:** Built for high-speed live bidding (eBay, Whatnot, HiBid, estate sales). Calculates reverse-target `Max` bids per lot after factoring in live spot prices (`Ag` / `Au`), Gold-to-Silver Ratio (`GSR`), target spot offset (`±%`), credit card cashback (`1%–5% CB`), and per-item vs. combined shipping.
  * **Stacker Mode:** Built for inventory tallying, macro trend checks, and numismatic research. Unlocks the multi-lot Basket into an interactive editable modal, links coin rows directly to **PCGS** Coin & Series Guides, and opens **12-month TradingView spot charts** on long-press.
* **Instant Lot Grading (`Auction Calc`):** Long-press any row in Auction Mode to enter a live ask/bid and immediately grade the deal from **Emerald** (`≤ -5.0%` bargain) to **Crimson** (`> +5.0%` over target).
* **Roll & Tube Multiplier Drawer:** Tap any left-side national flag or globe rail to scale single coins into full mint rolls or tubes (e.g., 50-coin U.S. Dime rolls) with automatic face value and troy ounce (`ozt`) math.

---

## Why It Is Useful

* **Thumb-Driven Gesture HUD:** Color-coded **Press** (Cyan), **Long-Press** (Coral-Rose), and **Swipe** (Lavender) interactions pack full terminal power into a clean, single-screen mobile interface without menu clutter.
* **Zero Bloat & Offline Capable:** Written in pure vanilla JavaScript (`~42KB`) with no external framework dependencies and full Service Worker (`sw.js`) caching for instant offline access on coin show floors.
* **Reverse-Target Discipline:** Instead of calculating premiums *after* you see a price, TroyMelt starts from your disciplined `Target $ / Troy Ounce` and shows your hard maximum bid before the hammer falls.

---

## Getting Started

### Option 1: Install as a Mobile App (Recommended)
1. Open **[https://rory2.github.io/TroyMelt/](https://rory2.github.io/TroyMelt/)** in Safari (iOS) or Chrome (Android).
2. Tap the **Share** button (iOS) or **Menu (`⋮`)** (Android) and select **Add to Home Screen** / **Install App**.
3. Launch **TroyMelt** directly from your home screen in full-screen standalone mode.

### Option 2: Run Locally
Because Progressive Web Apps require HTTP/HTTPS to register a Service Worker, serve the repository folder using any lightweight local server:

```bash
git clone https://github.com/rory2/TroyMelt.git
cd TroyMelt
python3 -m http.server 8080
```
Then visit `http://localhost:8080` in your browser.

---

## Quick Gesture Reference

| Control / Element | Press (Tap) | Long-Press | Swipe |
| :--- | :--- | :--- | :--- |
| **Hallmark Logo (`TROYMELT`)** | Toggle `AUCTION` ↔ `STACK` mode | Reset all fields & defaults | — |
| **Spot Readout (`Ag` / `Au`)** | Refresh live spot feed | Open 12m TradingView chart | — |
| **`Use Spot ±%` Pill** | Snap target back to `0%` spot | Open `-10%` to `+20%` offset grid | — |
| **Cash Back (`1.5% CB`)** | Toggle cashback discount on/off | Select `1%–5%` cashback rate | — |
| **`Shipping ⇄` Label** | Flip Per-Item ↔ Combined shipping | — | — |
| **Coin / Bar Row** | Add active quantity to Basket | **Auction:** Grade Ask (`Auction Calc`)<br>**Stacker:** Open PCGS Coin Guide | — |
| **Left Flag / Globe Rail** | Open Roll / Tube multiplier drawer | — | — |
| **Basket Bar** | **Stacker:** Open editable Basket modal | Clear basket | — |

---

## Where to Get Help

* **Complete Field Guide:** Refer to `TroyMelt_Complete_Field_Guide_v73.pdf` in this repository for visual walkthroughs of every gesture, modal, and variance grading tier.
* **Bug Reports & Feature Requests:** Open an issue on the [GitHub Issues](https://github.com/rory2/TroyMelt/issues) page with details on your device/browser and the specific coin row or calculation involved.

---

## Maintainer & Contributing

* **Maintainer:** [@rory2](https://github.com/rory2)
* **Contributions:** Community bug fixes, coin/bar database additions (`bb-database.js`), and UI refinements for noncommercial use are welcome via Pull Request. Please keep all pull requests dependency-free (vanilla HTML/CSS/JS) to preserve fast offline loading.

---

## License

Copyright © 2026 [@rory2](https://github.com/rory2).

This project is licensed under the **[PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0)**. Personal and noncommercial use, study, and modification are welcome; commercial use, resale, or monetized hosting is prohibited without a separate commercial license from the maintainer.
