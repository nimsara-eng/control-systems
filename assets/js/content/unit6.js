/* Unit 6 — Computer-aided design (LO-5) */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  CSD.units = CSD.units || [];
  CSD.units.push({
    id: 'unit-6', n: 6, lo: 'LO-5',
    title: 'Computer-aided design: MATLAB and Python',
    short: 'CAD',
    blurb: 'Control System Toolbox and python-control commands for every lab task.',
    lessons: [
      {
        id: 'u6-matlab', title: 'MATLAB Control System Toolbox essentials',
        html: String.raw`
<p>Each block below is a complete lab-style task. Copy, run, and compare with the labs in this app.</p>
<h4>Models and interconnection</h4>
<pre><code>s   = tf('s');
G   = 10/(s*(s+1));             % or tf(10, [1 1 0])
Gz  = zpk([], [0 -1], 10);      % zeros, poles, gain
H   = 1;
T   = feedback(G, H);           % G/(1+GH), negative feedback
L   = series(Gc, G);            % Gc*G
P   = parallel(G1, G2);         % G1+G2
pole(T), zero(T), dcgain(T)
[A,B,C,D] = tf2ss(10, [1 1 0]); % state space
sys = ss(A,B,C,D);  Gback = tf(sys);
damp(T)                         % wn and zeta of each pole</code></pre>
<h4>Time response</h4>
<pre><code>step(T); grid on
info = stepinfo(T)              % RiseTime, SettlingTime, Overshoot, Peak...
impulse(T)
t = 0:0.01:10;  lsim(T, t, t)   % ramp response
pzmap(T)</code></pre>
<h4>Root locus</h4>
<pre><code>rlocus(G); sgrid(0.5, [])       % zeta = 0.5 line
[K, poles] = rlocfind(G)         % click on the locus
rlocus(G); axis equal</code></pre>
<h4>Frequency response</h4>
<pre><code>bode(G); grid on
margin(G)                        % plots and prints GM, PM, crossovers
[Gm, Pm, Wpc, Wgc] = margin(G)
nyquist(G)</code></pre>
<h4>PID and compensators</h4>
<pre><code>C  = pid(Kp, Ki, Kd);            % parallel form
C2 = pidstd(Kp, Ti, Td);         % standard form
[C, info] = pidtune(G, 'PID')
Gc = 40.3*(s+4.41)/(s+17.8);     % lead from Unit 5
step(feedback(G,1), feedback(Gc*G,1)); legend('before','after')
controlSystemDesigner(G)         % interactive (sisotool)</code></pre>
<div class="tip"><b>Lab tip.</b> In a report, put the command, the plot and one sentence of interpretation together. Mark the measured values (overshoot, settling time, PM) on the plot itself.</div>`
      },
      {
        id: 'u6-python', title: 'Python (python-control) equivalents',
        html: String.raw`
<p>Free alternative: <code>pip install control matplotlib</code>.</p>
<pre><code>import control as ct
import matplotlib.pyplot as plt

s  = ct.tf('s')
G  = 10/(s*(s+1))
T  = ct.feedback(G, 1)
print(ct.poles(T), ct.zeros(T), ct.dcgain(T))

t, y = ct.step_response(T)
plt.plot(t, y); plt.grid(); plt.show()
print(ct.step_info(T))

ct.root_locus(G)                 # root locus
ct.bode_plot(G, dB=True)         # Bode
gm, pm, wpc, wgc = ct.margin(G)
print(gm, pm, wpc, wgc)

C = 2 + 3/s + 0.5*s              # PID
ct.step_response(ct.feedback(C*G, 1))
sys = ct.tf2ss(G)                # state space</code></pre>
<table>
<tr><th>Task</th><th>MATLAB</th><th>python-control</th></tr>
<tr><td>Closed loop</td><td><code>feedback(G,H)</code></td><td><code>ct.feedback(G,H)</code></td></tr>
<tr><td>Step specs</td><td><code>stepinfo</code></td><td><code>ct.step_info</code></td></tr>
<tr><td>Root locus</td><td><code>rlocus</code></td><td><code>ct.root_locus</code></td></tr>
<tr><td>Bode</td><td><code>bode</code>, <code>margin</code></td><td><code>ct.bode_plot</code>, <code>ct.margin</code></td></tr>
<tr><td>State space</td><td><code>ss</code>, <code>tf2ss</code></td><td><code>ct.ss</code>, <code>ct.tf2ss</code></td></tr>
</table>`
      },
      {
        id: 'u6-simulink', title: 'Simulink and lab practice',
        html: String.raw`
<ul>
<li>Build the loop with <b>Step → Sum (+−) → PID Controller → Transfer Fcn → Scope</b>, feedback from the output to the Sum.</li>
<li>Add a <b>Saturation</b> block after the controller to see integrator windup; turn on anti-windup (clamping) in the PID block.</li>
<li>Add a second <b>Step</b> into a Sum before the plant as a disturbance (start time > 0).</li>
<li>Use a <b>Transport Delay</b> block to see how delay eats phase margin.</li>
<li>Log signals with <b>To Workspace</b> and compute specs with <code>stepinfo(y, t)</code>.</li>
</ul>
<h4>Lab report checklist</h4>
<ol>
<li>Aim and the plant model (with parameter values and units).</li>
<li>Theory: expected specs from formulas.</li>
<li>Method: block diagram / code.</li>
<li>Results: plots with marked values, table comparing theory vs simulation vs hardware.</li>
<li>Discussion: why they differ (approximations, saturation, friction, noise).</li>
<li>Conclusion: did the design meet each spec?</li>
</ol>
<div class="tip"><b>Why this matters.</b> Labs are 20% of the module. A clean comparison table of "theory vs simulation" is the easiest way to score well.</div>`
      },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
