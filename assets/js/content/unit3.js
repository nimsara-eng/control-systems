/* Unit 3 — Feedback controllers (LO-2) */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  CSD.units = CSD.units || [];
  CSD.units.push({
    id: 'unit-3', n: 3, lo: 'LO-2',
    title: 'P, PI, PD and PID control',
    short: 'PID',
    blurb: 'What each action does, PID forms, Ziegler–Nichols tuning and disturbance rejection.',
    lessons: [
      {
        id: 'u3-why', title: 'Why feedback: tracking, disturbances, sensitivity',
        html: String.raw`
<p>With controller \(C\), plant \(G\), disturbance \(D\) at the plant input and sensor noise \(N\):</p>
\[ Y=\underbrace{\frac{CG}{1+CG}}_{T(s)}R+\underbrace{\frac{G}{1+CG}}_{\text{disturbance path}}D-\frac{CG}{1+CG}N \]
<ul>
<li><b>Sensitivity</b> \(S=\dfrac{1}{1+CG}\) and <b>complementary sensitivity</b> \(T=\dfrac{CG}{1+CG}\), with \(S+T=1\).</li>
<li>Large loop gain \(|CG|\): \(T\approx1\) (good tracking), \(S\approx0\) (disturbances and plant changes suppressed).</li>
<li>Sensitivity of \(T\) to changes in \(G\): \(S^T_G=\dfrac{\partial T/T}{\partial G/G}=\dfrac{1}{1+CGH}\).</li>
<li>The price: noise \(N\) passes through \(T\), and high gain can make the loop unstable.</li>
</ul>
<div class="ex">
<p class="q"><b>Example.</b> \(G(s)=\dfrac{1}{s+1}\) with P control \(C=K_p\). Find the steady-state error to a unit step reference and the steady-state output caused by a unit step disturbance at the plant input.</p>
<details><summary>Show solution</summary>
<p>Type 0 with \(K_{pos}=K_p\cdot G(0)=K_p\): \(e_{ss}=\dfrac{1}{1+K_p}\).</p>
<p>Disturbance: \(y_{ss}=\dfrac{G(0)}{1+K_pG(0)}=\dfrac{1}{1+K_p}\). Raising \(K_p\) reduces both, but never to zero: that needs integral action.</p>
</details></div>`
      },
      {
        id: 'u3-actions', title: 'What P, I and D each do',
        html: String.raw`
\[ u(t)=K_pe(t)+K_i\int_0^te(\tau)\,d\tau+K_d\frac{de(t)}{dt}\qquad C(s)=K_p+\frac{K_i}{s}+K_ds \]
<table class="effects">
<tr><th>Increase</th><th>Rise time</th><th>Overshoot</th><th>Settling time</th><th>Steady-state error</th><th>Stability</th></tr>
<tr><td>\(K_p\)</td><td>Decreases</td><td>Increases</td><td>Small change</td><td>Decreases (not zero for type 0)</td><td>Gets worse</td></tr>
<tr><td>\(K_i\)</td><td>Decreases</td><td>Increases</td><td>Increases</td><td>Eliminated</td><td>Gets worse</td></tr>
<tr><td>\(K_d\)</td><td>Small change</td><td>Decreases</td><td>Decreases</td><td>No effect</td><td>Improves (if \(K_d\) small)</td></tr>
</table>
<h4>Proportional</h4>
<p>Acts on the present error. More gain = faster and more accurate, but more oscillatory. For a type-0 plant it always leaves a steady-state error \(1/(1+K_pG(0))\).</p>
<h4>Integral</h4>
<p>Acts on the accumulated past error. Adds a pole at \(s=0\): system type +1, so the step error becomes zero. Adds 90° of phase lag, so it reduces stability. If the actuator saturates the integrator keeps growing (<b>integrator windup</b>) — use anti-windup (clamping or back-calculation).</p>
<h4>Derivative</h4>
<p>Acts on the rate of change (predicts the future error). Adds damping and phase lead, reducing overshoot. Never used alone (zero output for constant error). Amplifies high-frequency noise, so in practice use \(\dfrac{K_ds}{T_fs+1}\) (filtered derivative) and take the derivative of the measurement rather than the error to avoid "derivative kick" on set-point steps.</p>
<div class="tip"><b>Exam tip.</b> "Explain the effect of the integral term" questions want three points: removes steady-state error (raises type), slows/oscillates the response (phase lag), risk of windup.</div>
<p><a class="lablink" href="#lab-pid">Feel each gain in the PID lab →</a></p>`
      },
      {
        id: 'u3-forms', title: 'PI, PD and PID: forms, poles and zeros',
        html: String.raw`
<table>
<tr><th>Controller</th><th>Parallel form</th><th>Standard (ISA) form</th><th>Poles / zeros</th></tr>
<tr><td>PI</td><td>\(K_p+\dfrac{K_i}{s}=\dfrac{K_ps+K_i}{s}\)</td><td>\(K_p\Big(1+\dfrac{1}{T_is}\Big)\)</td><td>Pole at 0, zero at \(-K_i/K_p=-1/T_i\)</td></tr>
<tr><td>PD</td><td>\(K_p+K_ds\)</td><td>\(K_p(1+T_ds)\)</td><td>Zero at \(-K_p/K_d=-1/T_d\)</td></tr>
<tr><td>PID</td><td>\(\dfrac{K_ds^2+K_ps+K_i}{s}\)</td><td>\(K_p\Big(1+\dfrac{1}{T_is}+T_ds\Big)\)</td><td>Pole at 0, two zeros</td></tr>
</table>
<p>Conversion: \(K_i=K_p/T_i\), \(K_d=K_pT_d\).</p>
<p>PD behaves like a <b>lead</b> network (adds phase, improves transient). PI behaves like a <b>lag</b> network (improves steady state).</p>
<h4>Design by pole placement (matching coefficients)</h4>
<div class="ex">
<p class="q"><b>Example (PI).</b> \(G(s)=\dfrac{1}{s+3}\). Choose a PI controller so the closed-loop poles have \(\zeta=0.7\), \(\omega_n=4\) rad/s.</p>
<details><summary>Show solution</summary>
<p>\(1+\dfrac{K_ps+K_i}{s(s+3)}=0\Rightarrow s^2+(3+K_p)s+K_i=0\).</p>
<p>Desired: \(s^2+2(0.7)(4)s+16=s^2+5.6s+16\). Match: <b>\(K_p=2.6\), \(K_i=16\)</b>.</p>
<p>The closed loop has a zero at \(-K_i/K_p=-6.15\), so the real overshoot is 6.6% rather than the 4.6% of a pure second-order system. Step error is zero (type 1).</p>
</details></div>
<div class="ex">
<p class="q"><b>Example (PD).</b> \(G(s)=\dfrac{1}{s(s+1)}\). Choose \(K_p,K_d\) for \(\zeta=0.6\), \(\omega_n=5\) rad/s.</p>
<details><summary>Show solution</summary>
<p>\(s^2+s+K_ds+K_p=s^2+(1+K_d)s+K_p\). Desired \(s^2+6s+25\): <b>\(K_p=25\), \(K_d=5\)</b>.</p>
<p>The PD zero at \(-5\) raises the overshoot from 9.5% to about 19%. Always check the effect of controller zeros.</p>
</details></div>`
      },
      {
        id: 'u3-zn', title: 'Tuning PID: Ziegler–Nichols rules',
        html: String.raw`
<p>Ziegler–Nichols rules aim for a quarter-decay response (about 25% overshoot or more). They give a <b>starting point</b> that you then fine-tune.</p>
<h4>Method 1 — step-response (reaction-curve) method</h4>
<p>For plants with an S-shaped open-loop step response (no integrator, no dominant complex poles). Draw the tangent at the inflection point: it gives the delay \(L\) and time constant \(T\) (approximate plant \(\dfrac{Ke^{-Ls}}{Ts+1}\)).</p>
<table>
<tr><th>Controller</th><th>\(K_p\)</th><th>\(T_i\)</th><th>\(T_d\)</th></tr>
<tr><td>P</td><td>\(T/L\)</td><td>\(\infty\)</td><td>0</td></tr>
<tr><td>PI</td><td>\(0.9\,T/L\)</td><td>\(L/0.3\)</td><td>0</td></tr>
<tr><td>PID</td><td>\(1.2\,T/L\)</td><td>\(2L\)</td><td>\(0.5L\)</td></tr>
</table>
<h4>Method 2 — ultimate-gain (critical gain) method</h4>
<p>Use P control only and raise \(K_p\) until the output oscillates steadily: that gain is \(K_{cr}\) and the oscillation period is \(P_{cr}\). On paper, find \(K_{cr}\) from the Routh array (row of zeros) and \(P_{cr}=2\pi/\omega_{cr}\) from the auxiliary polynomial.</p>
<table>
<tr><th>Controller</th><th>\(K_p\)</th><th>\(T_i\)</th><th>\(T_d\)</th></tr>
<tr><td>P</td><td>\(0.5K_{cr}\)</td><td>\(\infty\)</td><td>0</td></tr>
<tr><td>PI</td><td>\(0.45K_{cr}\)</td><td>\(P_{cr}/1.2\)</td><td>0</td></tr>
<tr><td>PID</td><td>\(0.6K_{cr}\)</td><td>\(0.5P_{cr}\)</td><td>\(0.125P_{cr}\)</td></tr>
</table>
<p>The resulting PID is \(G_c(s)=0.075K_{cr}P_{cr}\dfrac{(s+4/P_{cr})^2}{s}\): a pole at the origin and a double zero at \(-4/P_{cr}\).</p>
<div class="ex">
<p class="q"><b>Example.</b> Unity feedback, \(G(s)=\dfrac{1}{s(s+1)(s+5)}\). Tune a PID controller with the second Ziegler–Nichols method.</p>
<details><summary>Show solution</summary>
<p>With P control: \(s^3+6s^2+5s+K_p=0\). Routh \(s^1\) row: \(\dfrac{30-K_p}{6}\Rightarrow K_{cr}=30\).</p>
<p>Auxiliary polynomial \(6s^2+30=0\Rightarrow\omega_{cr}=\sqrt5=2.236\) rad/s, \(P_{cr}=2\pi/\sqrt5=2.810\) s.</p>
<p>\(K_p=0.6(30)=18\), \(T_i=0.5(2.810)=1.405\) s, \(T_d=0.125(2.810)=0.351\) s.</p>
\[ G_c(s)=18\Big(1+\frac{1}{1.405s}+0.351s\Big)=\frac{6.32(s+1.4235)^2}{s} \]
<p>Simulated overshoot ≈ 62% — too high, so fine-tune. Keeping \(K_p=18\) and moving the double zero to \(-0.65\) (\(G_c=13.85(s+0.65)^2/s\), i.e. \(T_i=3.08\), \(T_d=0.77\)) brings it down to about 19%.</p>
</details></div>
<div class="tip"><b>Exam tip.</b> Write the table from memory in the margin as soon as you read a tuning question: the numbers 0.5 / 0.45, 1.2 / 0.6, 0.5, 0.125 are what the marks hang on.</div>`
      },
      {
        id: 'u3-dist', title: 'Disturbance rejection and practical PID',
        html: String.raw`
<p>For a disturbance \(D\) entering at the plant input, the output due to \(D\) is \(Y_D=\dfrac{G}{1+CG}D\).</p>
<table>
<tr><th>Controller</th><th>Steady-state output after a unit step disturbance (type-0 plant)</th></tr>
<tr><td>P (\(K_p\))</td><td>\(\dfrac{G(0)}{1+K_pG(0)}\) — reduced, never zero</td></tr>
<tr><td>PI / PID</td><td>0 — the integrator in the controller removes it</td></tr>
</table>
<p>The integrator must sit <b>before</b> the point where the disturbance enters. An integrator inside the plant does not remove a constant disturbance at the plant input.</p>
<h4>Other tools</h4>
<ul>
<li><b>Feedforward</b>: if \(D\) is measurable, add \(-D/G_{act}\) to the control signal so it is cancelled before it affects the output.</li>
<li><b>Anti-windup</b>: stop integrating when the actuator saturates.</li>
<li><b>Filtered derivative</b>: \(K_ds/(T_fs+1)\) with \(T_f\approx T_d/N\), \(N=5\)–20.</li>
<li><b>Set-point weighting / D on measurement</b>: avoids large spikes in \(u\) when the reference jumps.</li>
</ul>
<p><a class="lablink" href="#lab-pid">Add a step disturbance in the PID lab →</a></p>`
      },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
