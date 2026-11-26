/* Unit 1 — Modelling and transfer functions (LO-1) */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  CSD.units = CSD.units || [];
  CSD.units.push({
    id: 'unit-1', n: 1, lo: 'LO-1',
    title: 'Transfer functions and models',
    short: 'Models',
    blurb: 'Differential equations, Laplace transforms, block diagrams and state space.',
    lessons: [
      {
        id: 'u1-big-picture', title: 'The feedback loop, in one picture',
        html: String.raw`
<p>Every question in this module is about one loop. Learn its parts and signs once and you will never mix them up in the exam.</p>
<figure class="diagram" data-diagram="loop"></figure>
<table class="defs">
<tr><th>Signal / block</th><th>Meaning</th></tr>
<tr><td>\(r(t)\), \(R(s)\)</td><td>Reference (set-point, command)</td></tr>
<tr><td>\(e(t)\)</td><td>Error \(= r - b\), where \(b\) is the measured output (for unity feedback \(e=r-y\))</td></tr>
<tr><td>\(C(s)\) or \(G_c(s)\)</td><td>Controller / compensator (P, PI, PD, PID, lead, lag)</td></tr>
<tr><td>\(G(s)\) or \(G_p(s)\)</td><td>Plant: the process plus actuator</td></tr>
<tr><td>\(H(s)\)</td><td>Sensor / feedback path</td></tr>
<tr><td>\(d(t)\)</td><td>Disturbance entering the plant</td></tr>
</table>
<div class="key">
<p><b>Closed-loop transfer function (negative feedback)</b></p>
\[ T(s)=\frac{Y(s)}{R(s)}=\frac{C(s)G(s)}{1+C(s)G(s)H(s)} \]
<p>\(L(s)=C(s)G(s)H(s)\) is the <b>open-loop (loop) transfer function</b>. The <b>characteristic equation</b> is \(1+L(s)=0\); its roots are the closed-loop poles.</p>
</div>
<h4>Open loop vs closed loop</h4>
<table>
<tr><th></th><th>Open loop</th><th>Closed loop</th></tr>
<tr><td>Uses output measurement</td><td>No</td><td>Yes</td></tr>
<tr><td>Sensitivity to plant changes</td><td>High (error passes straight through)</td><td>Reduced by factor \(1/(1+L)\)</td></tr>
<tr><td>Disturbance rejection</td><td>None</td><td>Good when loop gain is high</td></tr>
<tr><td>Stability risk</td><td>Cannot be destabilised by gain</td><td>Can become unstable if gain too high</td></tr>
<tr><td>Cost</td><td>Cheap, no sensor</td><td>Sensor + controller, sensor noise enters</td></tr>
</table>
<div class="tip"><b>Exam tip.</b> Negative feedback gives a <b>plus</b> in the denominator: \(G/(1+GH)\). Positive feedback gives \(G/(1-GH)\). Write the sign of every summing junction on your diagram before reducing it.</div>`
      },
      {
        id: 'u1-laplace', title: 'Laplace transform toolkit',
        html: String.raw`
<p>The Laplace transform turns linear differential equations into algebra: \(\mathcal{L}\{f(t)\}=F(s)=\int_0^\infty f(t)e^{-st}\,dt\).</p>
<div class="cols">
<table>
<tr><th>\(f(t)\), \(t\ge0\)</th><th>\(F(s)\)</th></tr>
<tr><td>\(\delta(t)\) (impulse)</td><td>\(1\)</td></tr>
<tr><td>\(u(t)\) (unit step)</td><td>\(\dfrac1s\)</td></tr>
<tr><td>\(t\) (unit ramp)</td><td>\(\dfrac1{s^2}\)</td></tr>
<tr><td>\(\tfrac12 t^2\) (unit parabola)</td><td>\(\dfrac1{s^3}\)</td></tr>
<tr><td>\(t^n\)</td><td>\(\dfrac{n!}{s^{n+1}}\)</td></tr>
<tr><td>\(e^{-at}\)</td><td>\(\dfrac1{s+a}\)</td></tr>
<tr><td>\(te^{-at}\)</td><td>\(\dfrac1{(s+a)^2}\)</td></tr>
<tr><td>\(\sin\omega t\)</td><td>\(\dfrac{\omega}{s^2+\omega^2}\)</td></tr>
<tr><td>\(\cos\omega t\)</td><td>\(\dfrac{s}{s^2+\omega^2}\)</td></tr>
<tr><td>\(e^{-at}\sin\omega t\)</td><td>\(\dfrac{\omega}{(s+a)^2+\omega^2}\)</td></tr>
<tr><td>\(e^{-at}\cos\omega t\)</td><td>\(\dfrac{s+a}{(s+a)^2+\omega^2}\)</td></tr>
</table>
<table>
<tr><th>Property</th><th>Result</th></tr>
<tr><td>Linearity</td><td>\(\mathcal{L}\{af+bg\}=aF+bG\)</td></tr>
<tr><td>Derivative</td><td>\(\mathcal{L}\{\dot f\}=sF(s)-f(0)\)</td></tr>
<tr><td>2nd derivative</td><td>\(s^2F(s)-sf(0)-\dot f(0)\)</td></tr>
<tr><td>Integral</td><td>\(\mathcal{L}\{\int_0^t f\,d\tau\}=F(s)/s\)</td></tr>
<tr><td>Time delay</td><td>\(\mathcal{L}\{f(t-T)u(t-T)\}=e^{-sT}F(s)\)</td></tr>
<tr><td>Frequency shift</td><td>\(\mathcal{L}\{e^{-at}f(t)\}=F(s+a)\)</td></tr>
<tr><td>Final value</td><td>\(f(\infty)=\lim_{s\to0}sF(s)\)</td></tr>
<tr><td>Initial value</td><td>\(f(0^+)=\lim_{s\to\infty}sF(s)\)</td></tr>
</table>
</div>
<div class="warn"><b>Common mistake.</b> The final value theorem only works if \(sF(s)\) has all its poles in the left half-plane. For an unstable or oscillating system it gives a meaningless number. Check stability first.</div>
<h4>Partial fractions — the three cases</h4>
<ol>
<li><b>Distinct real poles:</b> \(\dfrac{N(s)}{(s+p_1)(s+p_2)}=\dfrac{K_1}{s+p_1}+\dfrac{K_2}{s+p_2}\), with \(K_i=\left.(s+p_i)F(s)\right|_{s=-p_i}\) (cover-up rule).</li>
<li><b>Repeated pole</b> \((s+p)^r\): terms \(\dfrac{K_1}{(s+p)^r}+\dots+\dfrac{K_r}{s+p}\); \(K_{k+1}=\dfrac1{k!}\dfrac{d^k}{ds^k}\big[(s+p)^rF(s)\big]_{s=-p}\).</li>
<li><b>Complex pair:</b> keep the quadratic, complete the square: \(\dfrac{As+B}{(s+a)^2+\omega^2}\) and use the \(e^{-at}\sin/\cos\) pairs.</li>
</ol>
<div class="ex">
<p class="q"><b>Example.</b> Find \(y(t)\) if \(Y(s)=\dfrac{2}{s(s+1)(s+2)}\).</p>
<details><summary>Show solution</summary>
<p>Cover-up: \(K_0=\frac{2}{(1)(2)}=1\), \(K_{-1}=\frac{2}{(-1)(1)}=-2\), \(K_{-2}=\frac{2}{(-2)(-1)}=1\).</p>
\[Y(s)=\frac1s-\frac{2}{s+1}+\frac{1}{s+2}\ \Rightarrow\ y(t)=1-2e^{-t}+e^{-2t}\]
<p>Check: final value \(\lim_{s\to0}sY(s)=2/2=1\). ✓</p>
</details></div>`
      },
      {
        id: 'u1-modelling', title: 'Modelling physical systems',
        html: String.raw`
<p>Write the physical law for each element, take Laplace transforms with <b>zero initial conditions</b>, then form output / input.</p>
<h4>Element laws</h4>
<table>
<tr><th>Domain</th><th>Element</th><th>Time law</th><th>Laplace (impedance)</th></tr>
<tr><td rowspan="3">Translational</td><td>Mass \(m\)</td><td>\(f=m\ddot x\)</td><td>\(ms^2\)</td></tr>
<tr><td>Damper \(b\)</td><td>\(f=b\dot x\)</td><td>\(bs\)</td></tr>
<tr><td>Spring \(k\)</td><td>\(f=kx\)</td><td>\(k\)</td></tr>
<tr><td rowspan="3">Rotational</td><td>Inertia \(J\)</td><td>\(T=J\ddot\theta\)</td><td>\(Js^2\)</td></tr>
<tr><td>Viscous friction \(B\)</td><td>\(T=B\dot\theta\)</td><td>\(Bs\)</td></tr>
<tr><td>Torsional spring \(K\)</td><td>\(T=K\theta\)</td><td>\(K\)</td></tr>
<tr><td rowspan="3">Electrical</td><td>Resistor \(R\)</td><td>\(v=Ri\)</td><td>\(R\)</td></tr>
<tr><td>Inductor \(L\)</td><td>\(v=L\,di/dt\)</td><td>\(Ls\)</td></tr>
<tr><td>Capacitor \(C\)</td><td>\(i=C\,dv/dt\)</td><td>\(1/(Cs)\)</td></tr>
</table>
<h4>Mass–spring–damper</h4>
\[ m\ddot x+b\dot x+kx=f(t)\ \Rightarrow\ \frac{X(s)}{F(s)}=\frac{1}{ms^2+bs+k}=\frac{1/m}{s^2+\frac bm s+\frac km} \]
<p>Compare with the standard second-order form: \(\omega_n=\sqrt{k/m}\), \(\zeta=\dfrac{b}{2\sqrt{km}}\), DC gain \(1/k\).</p>
<h4>Series RLC (output across \(C\))</h4>
\[ \frac{V_C(s)}{V_i(s)}=\frac{1/(Cs)}{R+Ls+1/(Cs)}=\frac{1}{LCs^2+RCs+1} \]
<p>Use impedances as a voltage divider; for an RC low-pass, \(V_C/V_i=1/(RCs+1)\), \(\tau=RC\).</p>
<h4>Op-amp circuits</h4>
<p>Inverting amplifier: \(\dfrac{V_o}{V_i}=-\dfrac{Z_f(s)}{Z_i(s)}\). With \(Z_i=R_1\) and \(Z_f=R_2+\frac1{Cs}\) you get a PI controller: \(-\dfrac{R_2Cs+1}{R_1Cs}=-\dfrac{R_2}{R_1}\Big(1+\dfrac{1}{R_2Cs}\Big)\).</p>
<h4>Armature-controlled DC motor</h4>
<p>Electrical: \(v_a=R_ai_a+L_a\dfrac{di_a}{dt}+K_b\omega\) (back emf). Mechanical: \(J\dot\omega+b\omega=K_ti_a\).</p>
\[ \frac{\Omega(s)}{V_a(s)}=\frac{K_t}{(Js+b)(L_as+R_a)+K_tK_b},\qquad \frac{\Theta(s)}{V_a(s)}=\frac{\Omega(s)}{s\,V_a(s)} \]
<p>If \(L_a\approx0\): \(\dfrac{\Omega}{V_a}=\dfrac{K_m}{\tau_ms+1}\) with \(K_m=\dfrac{K_t}{R_ab+K_tK_b}\), \(\tau_m=\dfrac{R_aJ}{R_ab+K_tK_b}\). In SI units \(K_t=K_b\).</p>
<h4>Linearisation</h4>
<p>Non-linear term \(f(x)\) near an operating point \(x_0\): \(f(x)\approx f(x_0)+f'(x_0)(x-x_0)\). Pendulum: \(ml^2\ddot\theta+mgl\sin\theta=T\); for small \(\theta\), \(\sin\theta\approx\theta\) so \(\Theta/T=1/(ml^2s^2+mgl)\).</p>
<div class="tip"><b>Exam tip.</b> For mechanical systems draw a free-body diagram for <b>each</b> mass and write "sum of forces = mass × acceleration". With two masses you get two equations; solve them simultaneously in \(s\) (Cramer's rule is fastest).</div>
<div class="ex">
<p class="q"><b>Example.</b> A DC motor has \(J=0.01\), \(b=0.1\), \(K_t=K_b=0.01\), \(R_a=1\,\Omega\), \(L_a=0.5\) H. Find \(\Omega(s)/V_a(s)\) and the steady-state speed for a 1 V step.</p>
<details><summary>Show solution</summary>
\[ \frac{\Omega}{V_a}=\frac{0.01}{(0.01s+0.1)(0.5s+1)+0.0001}=\frac{0.01}{0.005s^2+0.06s+0.1001} \]
<p>Poles: \(s=-2.00\) and \(s=-10.0\) (both real, overdamped). DC gain \(=0.01/0.1001=0.0999\), so \(\omega_{ss}\approx0.1\) rad/s for 1 V.</p>
</details></div>`
      },
      {
        id: 'u1-tf', title: 'Transfer functions, poles and zeros',
        html: String.raw`
<div class="key">
<p>The <b>transfer function</b> is the ratio of the Laplace transform of the output to that of the input, with all initial conditions zero:</p>
\[ G(s)=\frac{Y(s)}{U(s)}=\frac{b_ms^m+\dots+b_1s+b_0}{a_ns^n+\dots+a_1s+a_0}=K\frac{(s-z_1)\cdots(s-z_m)}{(s-p_1)\cdots(s-p_n)} \]
<ul>
<li><b>Poles</b> \(p_i\): roots of the denominator; they fix the natural response (stability, speed, oscillation).</li>
<li><b>Zeros</b> \(z_i\): roots of the numerator; they change how much of each mode appears.</li>
<li><b>Order</b> \(n\) = number of poles. <b>Proper</b> if \(m\le n\); strictly proper if \(m&lt;n\).</li>
<li><b>DC gain</b> \(=G(0)\) (steady-state output per unit step input, if stable).</li>
<li>Impulse response \(g(t)=\mathcal{L}^{-1}\{G(s)\}\).</li>
</ul></div>
<div class="ex">
<p class="q"><b>Example.</b> \(\ddot y+3\dot y+2y=\dot u+5u\). Find \(G(s)\), its poles, zeros and DC gain.</p>
<details><summary>Show solution</summary>
<p>Transform with zero ICs: \((s^2+3s+2)Y=(s+5)U\).</p>
\[G(s)=\frac{s+5}{s^2+3s+2}=\frac{s+5}{(s+1)(s+2)}\]
<p>Poles \(-1,-2\); zero \(-5\); DC gain \(G(0)=5/2=2.5\).</p>
</details></div>
<div class="warn"><b>Common mistake.</b> Writing the characteristic equation of the <b>open-loop</b> \(G(s)\) when the question asks about the <b>closed-loop</b> system. Closed-loop poles come from \(1+G(s)H(s)=0\).</div>
<p><a class="lablink" href="#lab-tf">Try it in the transfer-function calculator →</a></p>`
      },
      {
        id: 'u1-block', title: 'Block diagram reduction and Mason’s rule',
        html: String.raw`
<table>
<tr><th>Rule</th><th>Before</th><th>Equivalent</th></tr>
<tr><td>Series (cascade)</td><td>\(G_1\) then \(G_2\)</td><td>\(G_1G_2\)</td></tr>
<tr><td>Parallel</td><td>\(G_1\) and \(G_2\) into a summer</td><td>\(G_1\pm G_2\)</td></tr>
<tr><td>Negative feedback loop</td><td>\(G\) forward, \(H\) back</td><td>\(\dfrac{G}{1+GH}\)</td></tr>
<tr><td>Positive feedback loop</td><td>\(G\) forward, \(H\) back (+)</td><td>\(\dfrac{G}{1-GH}\)</td></tr>
<tr><td>Move summing point <b>behind</b> (upstream of) block \(G\)</td><td>\(Y=GX\pm Z\)</td><td>\(Y=G\,(X\pm Z/G)\): divide the added signal by \(G\)</td></tr>
<tr><td>Move summing point <b>ahead</b> (downstream of) block \(G\)</td><td>\(Y=G(X\pm Z)\)</td><td>\(Y=GX\pm GZ\): multiply the added signal by \(G\)</td></tr>
<tr><td>Move pick-off point <b>behind</b> block \(G\)</td><td>branch takes \(GX\)</td><td>branch takes \(X\) through an extra block \(G\)</td></tr>
<tr><td>Move pick-off point <b>ahead</b> of block \(G\)</td><td>branch takes \(X\)</td><td>branch takes \(GX\) through an extra block \(1/G\)</td></tr>
</table>
<h4>Strategy that always works</h4>
<ol>
<li>Name the signal after every summing junction (\(E_1, E_2,\dots\)).</li>
<li>Write one algebraic equation per junction.</li>
<li>Eliminate the internal signals. This is slower than graphical tricks but cannot go wrong.</li>
</ol>
<h4>Mason’s gain formula (signal-flow graphs)</h4>
\[ T=\frac{1}{\Delta}\sum_k P_k\Delta_k,\qquad \Delta=1-\sum L_i+\sum L_iL_j-\sum L_iL_jL_k+\cdots \]
<p>\(P_k\): gain of the \(k\)-th forward path. \(L_i\): loop gains (with their signs). \(L_iL_j\): products of pairs of <b>non-touching</b> loops. \(\Delta_k\): \(\Delta\) with every loop that touches path \(k\) removed.</p>
<div class="ex">
<p class="q"><b>Example.</b> \(G_1\to G_2\to G_3\) in series. A negative inner loop \(H_1\) is around \(G_2\) only, and a negative outer loop \(H_2\) runs from the output back to the input summer. Find \(Y/R\).</p>
<details><summary>Show solution</summary>
<p>Inner loop: \(\dfrac{G_2}{1+G_2H_1}\). Then series with \(G_1,G_3\) and close the outer loop:</p>
\[ \frac YR=\frac{G_1G_2G_3}{1+G_2H_1+G_1G_2G_3H_2} \]
<p>By Mason: one path \(P_1=G_1G_2G_3\); loops \(L_1=-G_2H_1\), \(L_2=-G_1G_2G_3H_2\); they touch, so \(\Delta=1+G_2H_1+G_1G_2G_3H_2\) and \(\Delta_1=1\). Same answer. ✓</p>
</details></div>
<div class="tip"><b>Exam tip.</b> With two inputs (\(R\) and a disturbance \(D\)) use superposition: set \(D=0\) to find \(Y/R\), then \(R=0\) to find \(Y/D\). Both share the same denominator \(1+L(s)\).</div>`
      },
      {
        id: 'u1-ss', title: 'State-space models',
        html: String.raw`
<div class="key">
\[ \dot{\mathbf x}=A\mathbf x+B u,\qquad y=C\mathbf x+Du \]
<p>Choose states as the energy-storing variables: positions and velocities of masses, capacitor voltages, inductor currents. The number of states equals the system order.</p>
\[ G(s)=C(sI-A)^{-1}B+D,\qquad \text{characteristic equation } \det(sI-A)=0 \]
<p>The eigenvalues of \(A\) are the poles of \(G(s)\).</p>
</div>
<h4>From a differential equation (phase variables)</h4>
<p>For \(\dddot y+a_2\ddot y+a_1\dot y+a_0y=b_0u\), let \(x_1=y,\ x_2=\dot y,\ x_3=\ddot y\):</p>
\[ A=\begin{bmatrix}0&1&0\\0&0&1\\-a_0&-a_1&-a_2\end{bmatrix},\ B=\begin{bmatrix}0\\0\\b_0\end{bmatrix},\ C=\begin{bmatrix}1&0&0\end{bmatrix} \]
<p>With numerator dynamics \(G=\dfrac{b_2s^2+b_1s+b_0}{s^3+a_2s^2+a_1s+a_0}\), use the same \(A\), \(B=[0\ 0\ 1]^T\) and \(C=[b_0\ b_1\ b_2]\) (controllable canonical form).</p>
<p>Mass–spring–damper with \(x_1=x\), \(x_2=\dot x\): \(A=\begin{bmatrix}0&1\\-k/m&-b/m\end{bmatrix}\), \(B=\begin{bmatrix}0\\1/m\end{bmatrix}\), \(C=[1\ 0]\).</p>
<div class="ex">
<p class="q"><b>Example.</b> \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\), \(C=[1\ 0]\), \(D=0\). Find \(G(s)\).</p>
<details><summary>Show solution</summary>
\[ sI-A=\begin{bmatrix}s&-1\\2&s+3\end{bmatrix},\quad \det=s^2+3s+2 \]
\[ (sI-A)^{-1}=\frac{1}{s^2+3s+2}\begin{bmatrix}s+3&1\\-2&s\end{bmatrix} \]
\[ G(s)=[1\ 0]\frac{1}{s^2+3s+2}\begin{bmatrix}1\\s\end{bmatrix}=\frac{1}{s^2+3s+2} \]
<p>Poles \(-1,-2\) = eigenvalues of \(A\). ✓ (2×2 inverse: swap the diagonal, negate the off-diagonal, divide by the determinant.)</p>
</details></div>
<p><a class="lablink" href="#lab-ss">Convert between forms in the state-space lab →</a></p>`
      },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
