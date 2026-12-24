import { CheckCircle2, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ProjectItem } from '../data/portfolioData';
import { DriverGuardDemo } from './demos/DriverGuardDemo';
import { HoneyHudDemo } from './demos/HoneyHudDemo';

interface ProjectSandboxProps {
  project: ProjectItem;
}

// 3. Lung Cancer Image Classification (CNN — Medical Scan Activation + Softmax)
const LUNG_SAMPLES = [
  {
    name: 'Scan A — Clear Parenchyma',
    probs: [86, 10, 4],
    label: 'Normal Tissue',
    heat: [12, 18, 10, 14, 15, 22, 14, 16, 11, 14, 18, 12],
  },
  {
    name: 'Scan B — Smooth Nodule Profile',
    probs: [14, 72, 14],
    label: 'Benign Pattern',
    heat: [18, 22, 30, 16, 28, 64, 58, 22, 16, 36, 34, 14],
  },
  {
    name: 'Scan C — Irregular High-Density Region',
    probs: [5, 13, 82],
    label: 'Suspicious / Malignant',
    heat: [22, 42, 78, 35, 38, 92, 95, 62, 24, 65, 84, 30],
  },
];

function LungCancerSandbox() {
  const [selected, setSelected] = useState(0);
  const sample = LUNG_SAMPLES[selected];
  const classes = ['Normal', 'Benign', 'Malignant'];

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Inspect simulated Keras CNN convolutional activation maps &amp; 3-class softmax outputs (conceptual model trained across 40,000 CT images at 89% accuracy).
      </p>
      <div className="flex flex-wrap gap-2">
        {LUNG_SAMPLES.map((s, idx) => (
          <button
            key={s.name}
            type="button"
            onClick={() => setSelected(idx)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all ${
              selected === idx
                ? 'btn-neon-primary border-transparent text-white'
                : 'border-slate-200 text-slate-600 hover:border-violet-400 dark:border-white/15 dark:text-slate-300'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-12">
        {/* Simulated Grad-CAM 4x3 activation patch grid */}
        <div className="rounded-xl border border-slate-200 bg-[#060914] p-4 sm:col-span-5 dark:border-white/10">
          <div className="font-mono text-[11px] text-cyan-300">CNN Conv2D Spatial Activation</div>
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {sample.heat.map((val, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor:
                    val > 70
                      ? `rgba(232, 121, 249, ${(val / 100).toFixed(2)})`
                      : val > 40
                      ? `rgba(34, 211, 238, ${(val / 100).toFixed(2)})`
                      : `rgba(139, 92, 246, ${(val / 100).toFixed(2)})`,
                }}
                className="flex h-10 items-center justify-center rounded border border-white/10 font-mono text-[10px] text-white"
              >
                {(val / 100).toFixed(2)}
              </div>
            ))}
          </div>
          <div className="mt-2 text-[11px] text-slate-400">4×3 spatial feature density proxy</div>
        </div>

        {/* Softmax bars */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:col-span-7 dark:border-white/10 dark:bg-[#060914]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Predicted class: <span className="font-semibold text-[#0F172A] dark:text-white">{sample.label}</span>
          </div>
          {classes.map((cls, i) => (
            <div key={cls} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-700 dark:text-slate-300">{cls}</span>
                <span className="font-mono tabular-nums text-violet-700 dark:text-fuchsia-300">{sample.probs[i]}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${sample.probs[i]}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 4. Credit Card Fraud Detection (Random Forest Ensemble Voting)
function FraudSandbox() {
  const [amount, setAmount] = useState(420);
  const [distanceKm, setDistanceKm] = useState(35);
  const [hour, setHour] = useState(14);
  const [txCount, setTxCount] = useState(2);

  const { score, fraudTrees, totalTrees } = useMemo(() => {
    let s = 8;
    if (amount > 1000) s += 30;
    else if (amount > 500) s += 16;
    if (distanceKm > 300) s += 28;
    else if (distanceKm > 100) s += 14;
    if (hour <= 5 || hour >= 23) s += 18;
    if (txCount >= 6) s += 20;
    else if (txCount >= 4) s += 10;
    const clamped = Math.min(98, s);
    return { score: clamped, fraudTrees: Math.round((clamped / 100) * 100), totalTrees: 100 };
  }, [amount, distanceKm, hour, txCount]);

  const flagged = score >= 55;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="fr-amt">Amount ($)</label><span className="font-mono tabular-nums">${amount}</span></div>
          <input id="fr-amt" type="range" min="10" max="3000" step="10" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full accent-violet-500" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="fr-dist">Distance from home (km)</label><span className="font-mono tabular-nums">{distanceKm} km</span></div>
          <input id="fr-dist" type="range" min="0" max="1000" step="10" value={distanceKm} onChange={(e) => setDistanceKm(Number(e.target.value))} className="w-full accent-fuchsia-500" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="fr-hr">Hour of day (24h)</label><span className="font-mono tabular-nums">{String(hour).padStart(2, '0')}:00</span></div>
          <input id="fr-hr" type="range" min="0" max="23" value={hour} onChange={(e) => setHour(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="fr-vel">Transactions in past hour</label><span className="font-mono tabular-nums">{txCount}</span></div>
          <input id="fr-vel" type="range" min="1" max="12" value={txCount} onChange={(e) => setTxCount(Number(e.target.value))} className="w-full accent-fuchsia-500" />
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#060914]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Random Forest Ensemble Verdict (100 estimators)</div>
            <div className={`mt-1 font-display text-2xl font-bold tabular-nums ${flagged ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-[#34D399]'}`}>
              {score}% — {flagged ? 'Flag for Review' : 'Legitimate'}
            </div>
          </div>
          <div className="font-mono text-xs text-slate-600 dark:text-slate-400">
            Precision 85% · Recall 80% · F1 87%
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
            <span>{fraudTrees} trees voted Fraud</span>
            <span>{totalTrees - fraudTrees} trees voted Safe</span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-emerald-500/30">
            <div className="h-full bg-gradient-to-r from-fuchsia-600 to-rose-500 transition-all duration-200" style={{ width: `${fraudTrees}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. Loan Approval Prediction (Logistic Regression + Live Sigmoid Curve)
function LoanSandbox() {
  const [credit, setCredit] = useState(720);
  const [income, setIncome] = useState(65000);
  const [loanAmt, setLoanAmt] = useState(18000);
  const [debtRatio, setDebtRatio] = useState(24);

  const z = -4.2 + (credit - 600) * 0.015 + (income / 25000) * 0.65 - (loanAmt / Math.max(income, 1)) * 2.1 - (debtRatio / 100) * 3.1;
  const prob = Math.round((1 / (1 + Math.exp(-z))) * 100);

  const sigmoidPoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const zv = -6 + (i / 24) * 12;
      const pv = 1 / (1 + Math.exp(-zv));
      const x = (i / 24) * 240;
      const y = 76 - pv * 66;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const markerX = Math.max(4, Math.min(236, ((Math.max(-6, Math.min(6, z)) + 6) / 12) * 240));
  const markerY = 76 - (prob / 100) * 66;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="ln-c">Credit score</label><span className="font-mono tabular-nums">{credit}</span></div>
          <input id="ln-c" type="range" min="450" max="850" step="5" value={credit} onChange={(e) => setCredit(Number(e.target.value))} className="w-full accent-violet-500" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="ln-i">Annual income ($)</label><span className="font-mono tabular-nums">${income.toLocaleString()}</span></div>
          <input id="ln-i" type="range" min="15000" max="180000" step="5000" value={income} onChange={(e) => setIncome(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="ln-a">Loan amount ($)</label><span className="font-mono tabular-nums">${loanAmt.toLocaleString()}</span></div>
          <input id="ln-a" type="range" min="2000" max="100000" step="2000" value={loanAmt} onChange={(e) => setLoanAmt(Number(e.target.value))} className="w-full accent-fuchsia-500" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="ln-d">Debt-to-income (%)</label><span className="font-mono tabular-nums">{debtRatio}%</span></div>
          <input id="ln-d" type="range" min="5" max="75" value={debtRatio} onChange={(e) => setDebtRatio(Number(e.target.value))} className="w-full accent-violet-500" />
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-12 sm:items-center dark:border-white/10 dark:bg-[#060914]">
        <div className="sm:col-span-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Logistic sigmoid score (94% model accuracy)</div>
          <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">{prob}%</div>
          <div className={`mt-2 text-sm font-semibold ${prob >= 55 ? 'text-emerald-600 dark:text-[#34D399]' : 'text-amber-600 dark:text-amber-400'}`}>
            {prob >= 55 ? 'Approved (above 55% boundary)' : 'Manual Underwriting Review'}
          </div>
        </div>
        <div className="sm:col-span-6">
          <svg viewBox="0 0 240 84" className="h-24 w-full">
            <line x1="0" y1={76 - 0.55 * 66} x2="240" y2={76 - 0.55 * 66} stroke="rgba(232,121,249,0.4)" strokeDasharray="4 4" />
            <polyline fill="none" stroke="#22d3ee" strokeWidth="2.5" points={sigmoidPoints} />
            <circle cx={markerX} cy={markerY} r="5.5" fill="#e879f9" stroke="#ffffff" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// 6. Employee Attrition Prediction (Interactive Decision Tree Path)
function AttritionSandbox() {
  const [overtime, setOvertime] = useState(true);
  const [satisfaction, setSatisfaction] = useState(2);
  const [tenure, setTenure] = useState(2);

  const path = useMemo(() => {
    const nodes = [
      { label: 'Root: Overtime', value: overtime ? 'Yes' : 'No' },
      { label: 'Split 2: Satisfaction', value: satisfaction <= 2 ? `${satisfaction}/4 (<= 2)` : `${satisfaction}/4 (> 2)` },
      { label: 'Split 3: Tenure', value: `${tenure} yrs` },
    ];
    const risk = overtime && satisfaction <= 2 ? 'Elevated Risk' : overtime && tenure < 2 ? 'Moderate Risk' : 'Low Attrition Risk';
    return { nodes, risk };
  }, [overtime, satisfaction, tenure]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col justify-center gap-2">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Frequent overtime</span>
          <button
            type="button"
            onClick={() => setOvertime((v) => !v)}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
              overtime ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300' : 'border-emerald-500/50 text-emerald-700 dark:text-[#34D399]'
            }`}
          >
            {overtime ? 'Yes (High load)' : 'No (Balanced)'}
          </button>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="at-sat">Job satisfaction (1–4)</label><span className="font-mono tabular-nums">{satisfaction}</span></div>
          <input id="at-sat" type="range" min="1" max="4" value={satisfaction} onChange={(e) => setSatisfaction(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="at-ten">Tenure (years)</label><span className="font-mono tabular-nums">{tenure} yrs</span></div>
          <input id="at-ten" type="range" min="0" max="12" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="w-full accent-fuchsia-500" />
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-4">
        {path.nodes.map((node) => (
          <div key={node.label} className="rounded-xl border border-violet-500/35 bg-slate-50 p-3 dark:bg-[#060914]">
            <div className="font-mono text-[10px] text-cyan-700 dark:text-[#22D3EE]">{node.label}</div>
            <div className="mt-1 text-xs font-bold text-[#0F172A] dark:text-white">{node.value}</div>
          </div>
        ))}
        <div className="rounded-xl border border-fuchsia-500/50 bg-fuchsia-500/10 p-3">
          <div className="font-mono text-[10px] text-fuchsia-700 dark:text-fuchsia-300">Leaf Output (92% acc.)</div>
          <div className="mt-1 text-xs font-bold text-[#0F172A] dark:text-white">{path.risk}</div>
        </div>
      </div>
    </div>
  );
}

// 7. Spam Email Detection (Naive Bayes & SVM + Token Highlighter)
const SPAM_TOKENS = ['free', 'winner', 'urgent', 'claim', 'prize', 'click', 'verify', 'lottery', 'offer', 'cash', 'limited', 'guaranteed'];

function SpamSandbox() {
  const [text, setText] = useState('URGENT: Congratulations! You are a winner—click here to claim your free cash prize offer.');

  const analysis = useMemo(() => {
    const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
    const hits = Array.from(new Set(words.filter((w) => SPAM_TOKENS.includes(w))));
    const nb = Math.min(99, Math.max(4, Math.round(12 + hits.length * 21)));
    const svm = Math.min(99, Math.max(3, Math.round(8 + hits.length * 23)));
    return { hits, nb, svm, isSpam: (nb + svm) / 2 >= 50 };
  }, [text]);

  return (
    <div className="space-y-4">
      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste an email subject or body..."
        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-fuchsia-400 focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
      />
      <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
        <button type="button" onClick={() => setText('Hi Kaviarasan, thanks for sharing your resume. Are you free Tuesday at 3pm for an interview?')} className="underline decoration-cyan-500/60 underline-offset-4 hover:text-[#22D3EE]">
          Try legitimate email
        </button>
        <button type="button" onClick={() => setText('LIMITED OFFER! Verify now to claim free guaranteed cash prize winner link!')} className="underline decoration-fuchsia-500/60 underline-offset-4 hover:text-fuchsia-400">
          Try spam sample
        </button>
      </div>
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2 dark:border-white/10 dark:bg-[#060914]">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Naive Bayes spam score</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#0F172A] dark:text-white">{analysis.nb}%</div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">SVM hyperplane score</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#0F172A] dark:text-white">{analysis.svm}%</div>
        </div>
        <div className="border-t border-slate-200 pt-3 text-xs sm:col-span-2 dark:border-white/10">
          <span className={`font-semibold ${analysis.isSpam ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-[#34D399]'}`}>
            Verdict: {analysis.isSpam ? 'Spam flagged' : 'Ham (Legitimate)'}
          </span>
          {analysis.hits.length > 0 && (
            <span className="ml-3 font-mono text-fuchsia-700 dark:text-fuchsia-300">
              Trigger tokens: {analysis.hits.join(', ')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// 8. House Price Prediction (Linear Regression + Feature Contribution Breakdown)
function HousePriceSandbox() {
  const [sqft, setSqft] = useState(1800);
  const [beds, setBeds] = useState(3);
  const [age, setAge] = useState(10);
  const [tier, setTier] = useState(2);

  const areaContrib = sqft * 145;
  const bedContrib = beds * 22000;
  const ageOffset = -age * 1400;
  const tierContrib = tier * 55000;
  const estimate = Math.round(45000 + areaContrib + bedContrib + ageOffset + tierContrib);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="hp-sq">Living area (sq ft)</label><span className="font-mono tabular-nums">{sqft.toLocaleString()} sq ft</span></div>
          <input id="hp-sq" type="range" min="600" max="4200" step="100" value={sqft} onChange={(e) => setSqft(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="hp-bd">Bedrooms</label><span className="font-mono tabular-nums">{beds}</span></div>
          <input id="hp-bd" type="range" min="1" max="6" value={beds} onChange={(e) => setBeds(Number(e.target.value))} className="w-full accent-fuchsia-500" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="hp-ag">Property age (yrs)</label><span className="font-mono tabular-nums">{age}</span></div>
          <input id="hp-ag" type="range" min="0" max="50" value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full accent-violet-500" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="hp-tr">Location index (1–4)</label><span className="font-mono tabular-nums">Tier {tier}</span></div>
          <input id="hp-tr" type="range" min="1" max="4" value={tier} onChange={(e) => setTier(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#060914]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Estimated valuation (Linear Regression · 20,000 rows)</div>
            <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">
              ${estimate.toLocaleString()}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
            <span>Area: +${areaContrib.toLocaleString()}</span>
            <span>Beds: +${bedContrib.toLocaleString()}</span>
            <span>Location: +${tierContrib.toLocaleString()}</span>
            <span className="text-amber-600 dark:text-amber-300">Age: -${Math.abs(ageOffset).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 9. Movie Recommendation System (KNN)
const CATALOG = [
  { title: 'Interstellar', genre: 'Sci-Fi', vec: [1, 0.9, 0.2, 0.8] },
  { title: 'Inception', genre: 'Sci-Fi', vec: [0.95, 0.85, 0.15, 0.9] },
  { title: 'Arrival', genre: 'Sci-Fi', vec: [0.9, 0.6, 0.4, 0.85] },
  { title: 'The Martian', genre: 'Sci-Fi', vec: [0.85, 0.65, 0.3, 0.6] },
  { title: 'Blade Runner 2049', genre: 'Sci-Fi', vec: [0.92, 0.78, 0.25, 0.92] },
  { title: 'Ex Machina', genre: 'AI / Thriller', vec: [0.88, 0.55, 0.35, 0.94] },
  { title: 'Gravity', genre: 'Sci-Fi', vec: [0.78, 0.72, 0.1, 0.55] },
  { title: 'Tenet', genre: 'Action / Sci-Fi', vec: [0.9, 0.92, 0.1, 0.88] },
  { title: 'Her', genre: 'AI / Drama', vec: [0.82, 0.2, 0.85, 0.78] },
  { title: 'Dune', genre: 'Epic Sci-Fi', vec: [0.93, 0.88, 0.28, 0.76] },
  { title: 'The Matrix', genre: 'AI / Action', vec: [0.96, 0.95, 0.12, 0.85] },
];

function MovieSandbox() {
  const [selected, setSelected] = useState(CATALOG[0].title);

  const recs = useMemo(() => {
    const base = CATALOG.find((m) => m.title === selected) ?? CATALOG[0];
    return CATALOG.filter((m) => m.title !== base.title)
      .map((m) => {
        const d = Math.sqrt(base.vec.reduce((acc, v, i) => acc + (v - m.vec[i]) ** 2, 0));
        return { ...m, similarity: Math.max(55, Math.round((1 - d / 2) * 100)) };
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 10);
  }, [selected]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="mv-select" className="text-xs font-medium text-slate-700 dark:text-slate-300">
          Seed title:
        </label>
        <select
          id="mv-select"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-fuchsia-400 focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
        >
          {CATALOG.map((m) => (
            <option key={m.title}>{m.title}</option>
          ))}
        </select>
        <span className="text-xs text-slate-500 dark:text-slate-400">Top 10 KNN Euclidean matches</span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {recs.map((rec, i) => (
          <div key={rec.title} className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-[#060914]">
            <div className="flex items-center justify-between">
              <span className="text-[#0F172A] dark:text-white">
                <span className="mr-2 font-mono text-xs text-violet-600 dark:text-fuchsia-300">{String(i + 1).padStart(2, '0')}</span>
                {rec.title}
              </span>
              <span className="font-mono text-xs tabular-nums text-cyan-700 dark:text-[#22D3EE]">{rec.similarity}%</span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400" style={{ width: `${rec.similarity}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 10. Country Economic Analysis (KNN — Interactive 2D Regime Scatter Plot)
const ECON_PATTERNS = [
  { name: 'High-Growth Emerging', cx: 7.5, cy: 4.5, color: '#22d3ee' },
  { name: 'Advanced Service Economy', cx: 2.2, cy: 2.2, color: '#34d399' },
  { name: 'Industrial Export Hub', cx: 4.8, cy: 3.5, color: '#a78bfa' },
  { name: 'Resource-Driven Market', cx: 5.5, cy: 10.5, color: '#fb7185' },
  { name: 'Developing Agricultural', cx: 4.4, cy: 7.5, color: '#f59e0b' },
  { name: 'Transition Mixed Economy', cx: 3.1, cy: 5.2, color: '#e879f9' },
];

function EconomySandbox() {
  const [gdpGrowth, setGdpGrowth] = useState(6.2);
  const [inflation, setInflation] = useState(4.5);

  const classified = useMemo(() => {
    let best = ECON_PATTERNS[0];
    let minD = Infinity;
    for (const pat of ECON_PATTERNS) {
      const d = Math.hypot(gdpGrowth - pat.cx, inflation - pat.cy);
      if (d < minD) {
        minD = d;
        best = pat;
      }
    }
    return best;
  }, [gdpGrowth, inflation]);

  const pointX = 16 + (gdpGrowth / 10) * 208;
  const pointY = 104 - (inflation / 14) * 92;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="ec-gdp">GDP growth (%)</label><span className="font-mono tabular-nums">{gdpGrowth.toFixed(1)}%</span></div>
          <input id="ec-gdp" type="range" min="0" max="10" step="0.2" value={gdpGrowth} onChange={(e) => setGdpGrowth(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><label htmlFor="ec-inf">Inflation (%)</label><span className="font-mono tabular-nums">{inflation.toFixed(1)}%</span></div>
          <input id="ec-inf" type="range" min="0.5" max="14" step="0.5" value={inflation} onChange={(e) => setInflation(Number(e.target.value))} className="w-full accent-fuchsia-500" />
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-12 sm:items-center dark:border-white/10 dark:bg-[#060914]">
        <div className="sm:col-span-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Nearest KNN Cluster (of 6 economic regimes)</div>
          <div className="mt-1 inline-flex items-center gap-2 font-display text-lg font-semibold text-[#0F172A] dark:text-white">
            <Sparkles className="h-4 w-4 text-fuchsia-400" />
            {classified.name}
          </div>
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-[#34D399]">
            <CheckCircle2 className="h-4 w-4" />
            Euclidean nearest centroid matched
          </div>
        </div>
        <div className="sm:col-span-6">
          <svg viewBox="0 0 240 116" className="h-28 w-full rounded-lg border border-white/10 bg-[#040712]">
            {ECON_PATTERNS.map((pat) => {
              const cx = 16 + (pat.cx / 10) * 208;
              const cy = 104 - (pat.cy / 14) * 92;
              return (
                <circle
                  key={pat.name}
                  cx={cx}
                  cy={cy}
                  r={pat.name === classified.name ? 7 : 4.5}
                  fill={pat.color}
                  opacity={pat.name === classified.name ? 0.95 : 0.45}
                />
              );
            })}
            <circle cx={pointX} cy={pointY} r="5" fill="#ffffff" stroke="#e879f9" strokeWidth="2.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function ProjectSandbox({ project }: ProjectSandboxProps) {
  switch (project.id) {
    case 'honey-assistant':
      return <HoneyHudDemo />;
    case 'driver-drowsiness':
      return <DriverGuardDemo />;
    case 'lung-cancer-cnn':
      return <LungCancerSandbox />;
    case 'credit-card-fraud':
      return <FraudSandbox />;
    case 'loan-approval':
      return <LoanSandbox />;
    case 'employee-attrition':
      return <AttritionSandbox />;
    case 'spam-email-detection':
      return <SpamSandbox />;
    case 'house-price-prediction':
      return <HousePriceSandbox />;
    case 'movie-recommender':
      return <MovieSandbox />;
    case 'country-economic-analysis':
      return <EconomySandbox />;
    default:
      return <HoneyHudDemo />;
  }
}
