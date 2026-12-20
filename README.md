# SAFFRON COMMAND — Growth & Franchise Control Tower

Enterprise decision-support prototype built for **IIM Kozhikode White Knight 2027 (Round 2)** demonstrating how **Saffron Table Brands India Ltd.** manages its transition from capital-intensive COCO growth to a disciplined, partner-funded **Hollins Bakehouse** network of **2,500 stores by June 2031**.

Core operating thesis:
> **"No store opens until its economics, people, supply and liquidity are ready."**

---

## Key Modules

1. **Executive Control Tower**
   - Tracks March 2026 baseline (`1,080` full stores: `705` India COCO, `335` India FOFO, `~40` Overseas unclassified, plus `20` pilot kiosks tracked separately), `₹250 Cr` available funding capacity (cash + undrawn debt), `46%` FY26 manager attrition, and `1,200` store-equivalents existing bakery capacity.
   - Plots the 3-series rollout chart (`Proposed full stores`, `Contractual target`, `85% intervention threshold`) highlighting **FY28–FY30** as milestones requiring written renegotiation.
   - Includes an interactive **Actionable Exception Feed** with drill-down detail drawers.

2. **Store Launch Approval Engine (5 Mandatory Gates)**
   - Evaluates any proposed store cluster across:
     - **G1: Commercial Viability** (FOFO payback `≤ 4.5 yrs`, COCO format hurdles)
     - **G2: People Readiness** (certified manager availability vs. store + regional pipeline demand)
     - **G3: Supply Readiness** (certified bakery throughput-equivalents headroom)
     - **G4: Capital Discipline** (incremental company capex vs. `₹50 Cr` minimum liquidity floor)
     - **G5: Partner & Quality Readiness** (partner certification + brand/food-safety audit)
   - Enforces non-overridability: failed mandatory gates cannot be overridden by a favourable payback or overall score. Outputs `APPROVE FOR PLANNING`, `CONDITIONAL APPROVAL`, `DEFER`, or `REJECT` with exact corrective actions.

3. **Franchise 2.0 Module**
   - Side-by-side Legacy (`₹80L` capex, `7.0 yr` payback) vs. Proposed Franchise 2.0 (`₹60L` capex, `₹2.2L` operating savings, `4.40 yr` payback, `8%` retained royalty) calculator.
   - Separately models Saffron Table net royalty spread (`2.5%`), supply gross margin (`20%` on `30%` supply purchases — explicitly never treating gross supply purchases as profit), partner support cost (`2%`), and restricted marketing fee (`4%`).
   - Includes staged onboarding (`Select → Pilot → Certify → Expand in tranches → Monitor → Remediate or Transfer`) and illustrative regional partner profiles.

4. **Expansion Scenario Simulator**
   - Six presets including *Recommended Cluster-Led Hybrid*, *COCO-Led Acceleration*, *IPO Delayed by 12 Months*, *IPO Unavailable*, *Partner Recruitment Below Target*, and *Persistent Attrition & Bakery Delays*.
   - Full parameter controls, liquidity bridge chart, store mix chart, CSV export, and reset-to-baseline.

5. **People & Supply Capacity**
   - Tracks COCO manager demand vs. in-house academy graduates separately from FOFO demand vs. partner graduates (`46% → 20%` attrition target).
   - Tracks central bakery capacity (`1,200` existing + `1,000` Bakery-2 in `FY29` at `₹60 Cr / 18m` + up to `400` contract manufacturing bridge = `2,600` by Jun 2031).

6. **Hollins Contract Management**
   - Compares **Package A** (Existing Terms), **Package B** (Revised Interim Milestones), **Package C** (0.5x Kiosk Recognition + 0.5pp Blanket COCO Uplift), and **Package D** (Format-Specific Royalty).
   - All proposed amendments remain **unsigned** unless explicitly toggled to a simulated signed state.

7. **Implementation Roadmap & Judge Demo Mode**
   - Three-phase execution plan (`FY27–28 Stabilise`, `FY29–30 Scale`, `FY31 Secure Renewal`) across Hubs A–D.
   - Dedicated **Run Demo** button guiding judges through a 7-step 60–90 second narrative.

---

## Baseline Reconciliation & Calculation Rules

The deterministic engines in `src/engines/` reconcile directly to the case Excel workbook:

| Metric | Reconciled Baseline Value |
|---|---:|
| Gross Store Openings (FY27–Jun 31) | **1,713** |
| Company-Funded Store Capex | **₹145.5 Cr** (`₹145.52 Cr`) |
| Partner-Funded Store Capex | **₹899.4 Cr** |
| Pre-IPO Available Liquidity (FY28) | **₹54.8 Cr** (`₹4.8 Cr` above `₹50 Cr` floor) |
| 12-Month IPO Delay Shortfall (FY29 vs `₹50 Cr` floor) | **₹76.2 Cr** (`-₹26.2 Cr` pre-IPO liquidity) |
| Legacy vs. Proposed FOFO Payback | **7.00 yrs** → **4.40 yrs** |

- **Available Liquidity** = Cash + Undrawn Debt Facilities (explicitly distinguished from pure cash balance).
- **Cash Recovery** = Implied annual payback recovery (`Capex / Payback`), explicitly not equated to EBITDA.
- **Supply Revenue vs. Profit**: 30% franchise supply purchases represent gross revenue; parent contribution uses the separately configured supply gross margin (`20%` baseline).
- **Throughput-Equivalents vs. Contractual Store-Equivalents**: Kiosks impose `0.35x` bakery throughput load regardless of whether Hollins grants `0.5x` contractual store recognition.

---

## Local Development, Testing & Deployment

### Prerequisites
- Node.js `>= 18`
- npm `>= 9`

### Run Locally
```bash
npm install
npm run dev
```

### Run Deterministic Engine Tests
```bash
npm test
```

### Production Build
```bash
npm run build
npm run preview
```

### Deploy (Vercel / GitHub Pages)
- **Vercel**: Connect repository (or deploy `dist/`). `vercel.json` is pre-configured with SPA rewrites.
- **GitHub Pages**: `vite.config.ts` sets `base: './'`, allowing direct static hosting of `dist/` on any repository subpath.

---

## Concise 60–90 Second Judge Demo Script

Click **Run Demo** in the top bar and step through:
1. **Control Tower**: Show the proposed path from `1,080` to `2,500` stores, noting `FY28–30` written renegotiation and `86%` partner funding (`₹899.4 Cr` vs `₹145.5 Cr`).
2. **12-Month IPO Delay**: Trigger the delay to reveal the `₹76.2 Cr` shortfall against the `₹50 Cr` liquidity floor in FY29.
3. **Unviable COCO Proposal**: Test the 85-store NCR COCO batch (`₹60.35 Cr` capex) — Gate **G4** blocks it (`REJECT`), demonstrating that metro daily sales cannot override capital/people/supply gates.
4. **Viable Franchise 2.0 Cluster**: Evaluate the 12-store Pune FOFO cluster (`₹60L` capex, `4.35 yr` payback, `₹0` company capex, certified partner & managers) — all 5 gates clear (`APPROVE FOR PLANNING`).
