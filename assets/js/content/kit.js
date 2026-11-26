/* Exam kit content: formula sheet, study plan, question playbooks. */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});

  CSD.formulas = [
    { t: 'Feedback and transfer functions', h: String.raw`
<p>\(T=\dfrac{G}{1+GH}\) (negative), \(\dfrac{G}{1-GH}\) (positive). Char. eq. \(1+GH=0\).</p>
<p>Mason: \(T=\frac1\Delta\sum P_k\Delta_k\), \(\Delta=1-\sum L_i+\sum L_iL_j-\dots\)</p>
<p>SS: \(G=C(sI-A)^{-1}B+D\); poles = eig\((A)\).</p>
<p>Impedances \(R,\ Ls,\ 1/(Cs)\); mech. \(ms^2,\ bs,\ k\).</p>
<p>FVT \(f(\infty)=\lim_{s\to0}sF(s)\) (stable only).</p>` },
    { t: 'First and second order', h: String.raw`
<p>\(\dfrac{K}{\tau s+1}\): \(T_r=2.2\tau\), \(T_s=4\tau\), 63.2% at \(\tau\).</p>
<p>\(\dfrac{\omega_n^2}{s^2+2\zeta\omega_ns+\omega_n^2}\), \(s=-\zeta\omega_n\pm j\omega_n\sqrt{1-\zeta^2}\), \(\zeta=\cos\theta\).</p>
<p>\(T_p=\dfrac{\pi}{\omega_n\sqrt{1-\zeta^2}}\quad T_s=\dfrac{4}{\zeta\omega_n}\quad \%OS=100e^{-\zeta\pi/\sqrt{1-\zeta^2}}\)</p>
<p>\(\zeta=\dfrac{-\ln(\%OS/100)}{\sqrt{\pi^2+\ln^2(\%OS/100)}}\quad T_r=\dfrac{\pi-\cos^{-1}\zeta}{\omega_d}\)</p>` },
    { t: 'Steady-state error (unity feedback)', h: String.raw`
<p>Type = integrators in \(GH\). \(K_p=\lim G,\ K_v=\lim sG,\ K_a=\lim s^2G\).</p>
<p>Step \(\dfrac{1}{1+K_p}\), ramp \(\dfrac1{K_v}\), parabola \(\dfrac1{K_a}\).</p>
<p>Non-unity: \(G_e=\dfrac{G}{1+GH-G}\). Disturbance: \(e_{ss}=-\dfrac{1}{1/G_2(0)+G_1(0)}\).</p>` },
    { t: 'Routh–Hurwitz', h: String.raw`
<p>\(b_1=\dfrac{a_{n-1}a_{n-2}-a_na_{n-3}}{a_{n-1}}\); sign changes in column 1 = RHP roots.</p>
<p>0 in first column → ε. Row of zeros → aux. poly \(P(s)\), use \(P'(s)\); roots of \(P\) are the \(j\omega\) pair.</p>` },
    { t: 'PID', h: String.raw`
<p>\(K_p+\dfrac{K_i}{s}+K_ds=K_p\big(1+\frac1{T_is}+T_ds\big)\), \(K_i=K_p/T_i\), \(K_d=K_pT_d\).</p>
<p>ZN ultimate: P \(0.5K_{cr}\); PI \(0.45K_{cr},\ P_{cr}/1.2\); PID \(0.6K_{cr},\ 0.5P_{cr},\ 0.125P_{cr}\).</p>
<p>ZN reaction: P \(T/L\); PI \(0.9T/L,\ L/0.3\); PID \(1.2T/L,\ 2L,\ 0.5L\).</p>` },
    { t: 'Root locus', h: String.raw`
<p>Angle \(\angle GH=\pm180^\circ(2k+1)\); magnitude \(K=\prod|s-p|/\prod|s-z|\).</p>
<p>\(\sigma_a=\dfrac{\sum p-\sum z}{n-m}\), \(\theta_a=\dfrac{(2k+1)180^\circ}{n-m}\). Breakaway \(dK/ds=0\).</p>
<p>\(\theta_{dep}=180^\circ-\sum\angle\text{(other poles)}+\sum\angle\text{(zeros)}\).</p>
<p>Lead \(K_c\frac{s+1/T}{s+1/(\alpha T)}\); deficiency \(\phi=-180^\circ-\angle G(s_d)\).</p>` },
    { t: 'Frequency response', h: String.raw`
<p>\(y_{ss}=A|G(j\omega)|\sin(\omega t+\angle G)\). dB \(=20\log|G|\).</p>
<p>Pole: −20 dB/dec, −3 dB & −45° at corner. Quadratic: −40 dB/dec, \(M_r=\frac{1}{2\zeta\sqrt{1-\zeta^2}}\) at \(\omega_n\sqrt{1-2\zeta^2}\).</p>
<p>\(GM=-20\log|GH(j\omega_{pc})|\), \(PM=180^\circ+\angle GH(j\omega_{gc})\). \(\zeta\approx PM/100\). Delay: \(-\omega T\).</p>` },
    { t: 'Bode lead / lag', h: String.raw`
<p>Lead: \(\alpha=\dfrac{1-\sin\phi_m}{1+\sin\phi_m}\), \(\phi_m=PM_{req}-PM+5\text{–}12^\circ\); \(\omega_m\) where \(|KG|=-10\log(1/\alpha)\); \(T=\frac{1}{\omega_m\sqrt\alpha}\); \(K_c=K/\alpha\).</p>
<p>Lag: new \(\omega_{gc}\) where \(\angle KG=-180+PM_{req}+5\text{–}12\); \(20\log\beta=|KG(j\omega_{gc})|\); zero \(\omega_{gc}/10\); pole zero/\(\beta\); \(K_c=K/\beta\).</p>` },
  ];

  CSD.plan = [
    { d: 'Day 1', u: 1, tasks: ['Read: The feedback loop + Laplace toolkit', 'Concept quiz: Unit 1 (10 questions)'] },
    { d: 'Day 2', u: 1, tasks: ['Read: Modelling physical systems + Transfer functions', 'TF calculator: try the DC-motor and RLC examples'] },
    { d: 'Day 3', u: 1, tasks: ['Read: Block diagrams & Mason + State space', 'State-space lab: convert 3 systems both ways'] },
    { d: 'Day 4', u: 2, tasks: ['Read: Pole location, first and second order', 'Step-response lab: every preset', 'Drill: second-order specs ×5'] },
    { d: 'Day 5', u: 2, tasks: ['Read: Extra poles/zeros + Steady-state error', 'Drill: steady-state error ×5, velocity constant ×3'] },
    { d: 'Day 6', u: 2, tasks: ['Read: Routh–Hurwitz', 'Routh lab: all presets by hand first, then check', 'Drill: Routh range of K ×3, RHP count ×3'] },
    { d: 'Day 7', u: 2, tasks: ['Exam-style Q1 and Q6 under time', 'Flashcards: Units 1–2 until box 3'] },
    { d: 'Day 8', u: 3, tasks: ['Read: Why feedback + P, I, D actions + PID forms', 'PID lab: feel each gain on two plants'] },
    { d: 'Day 9', u: 3, tasks: ['Read: Ziegler–Nichols + disturbance rejection', 'Exam-style Q2', 'Drill: ZN ×3, PI pole placement ×3'] },
    { d: 'Day 10', u: 4, tasks: ['Read: Root-locus idea + sketching rules', 'Root-locus lab: first four presets'] },
    { d: 'Day 11', u: 4, tasks: ['Read: Worked sketches', 'Sketch 3 loci by hand, then check in the lab', 'Drill: asymptotes ×3, breakaway ×3'] },
    { d: 'Day 12', u: 4, tasks: ['Read: Choosing the gain + Lead with root locus', 'Compensator lab: root-locus mode, all presets'] },
    { d: 'Day 13', u: 4, tasks: ['Read: Lag with root locus', 'Exam-style Q3 under time'] },
    { d: 'Day 14', u: 4, tasks: ['Concept quiz: Units 3–4', 'Flashcards: Units 3–4 until box 3'] },
    { d: 'Day 15', u: 5, tasks: ['Read: Frequency response + basic factors', 'Bode lab: every preset, compare dashed and solid'] },
    { d: 'Day 16', u: 5, tasks: ['Read: Sketching a Bode plot', 'Sketch 3 Bode plots by hand', 'Drill: Bode magnitude ×5'] },
    { d: 'Day 17', u: 5, tasks: ['Read: Margins + reading performance', 'Exam-style Q4', 'Drill: phase margin ×5'] },
    { d: 'Day 18', u: 5, tasks: ['Read: Lead and lag on the Bode plot', 'Compensator lab: lead and lag modes', 'Exam-style Q5'] },
    { d: 'Day 19', u: 6, tasks: ['Read: Unit 6', 'Redo 3 lab tasks in MATLAB or Python', 'Lab-report checklist'] },
    { d: 'Day 20', u: 0, tasks: ['Full mock: all six exam-style questions in one sitting', 'Mark yourself with the step solutions'] },
    { d: 'Day 21', u: 0, tasks: ['Write the formula sheet from memory, then compare', 'Read the common mistakes list', 'Flashcards: all, then rest'] },
  ];

  CSD.playbooks = [
    { t: '“Derive the transfer function”', s: ['Draw the free-body / circuit diagram and label every variable.', 'Write one law per element or node (Newton, KVL/KCL).', 'Take Laplace transforms with zero initial conditions.', 'Eliminate internal variables; write output/input as a ratio of polynomials.', 'State poles, zeros and DC gain; check units.'] },
    { t: '“Find the specs / design K for a given ζ”', s: ['Get the closed-loop TF and match it to the standard second-order form.', 'Write ζ and ωn as functions of K; solve.', 'Compute Tp, Ts, %OS, Tr with formulas and units.', 'If higher order, justify the dominant-pole approximation.'] },
    { t: '“Find the range of K for stability”', s: ['Write 1 + KG(s)H(s) = 0 as a polynomial.', 'Check the necessary condition.', 'Build the Routh array symbolically.', 'Require every first-column entry > 0; intersect the conditions.', 'At the boundary K, use the auxiliary polynomial for ω.'] },
    { t: '“Sketch the root locus”', s: ['List poles/zeros, n, m, number of branches.', 'Real-axis segments.', 'Asymptote centroid and angles.', 'Breakaway/break-in from dK/ds = 0 (keep valid roots).', 'jω crossing with Routh.', 'Departure/arrival angles for complex poles/zeros.', 'Draw neatly, arrows towards increasing K, label key values.'] },
    { t: '“Sketch the Bode plot and find margins”', s: ['Rewrite in Bode form; find K_B and the number of integrators.', 'List corner frequencies and slope changes.', 'Draw the low-frequency line through 20 log K_B at ω = 1.', 'Draw the phase by adding factor phases at a few frequencies.', 'Read ωgc, ωpc; compute GM and PM; state stability.'] },
    { t: '“Design a lead/lag compensator”', s: ['Set K for the steady-state spec.', 'Find the current PM (Bode) or angle deficiency (root locus).', 'Follow the procedure step by step with numbers.', 'Write Gc(s) in full.', 'Verify every spec and say what you would do if one is not met.'] },
    { t: '“Tune a PID with Ziegler–Nichols”', s: ['Choose the method that fits the data (S-curve → method 1, Kcr → method 2).', 'Find Kcr and Pcr with Routh if needed.', 'Apply the table; give Kp, Ti, Td and Gc(s).', 'Comment: large overshoot is expected; fine-tune.'] },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
