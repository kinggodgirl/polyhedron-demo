// 정다면체 2차시 — 장면과 도형. 공통 엔진(core.js)을 그대로 쓴다.
// 흐름: 도입(5개 정다면체 표지·층수 퀴즈·학습목표·지난 시간)
//       → 정다면체의 뜻(정다각형·조건① 면 비교·조건② 꼭짓점 비교 & 정면 대칭 대비·뜻·적용 판정)
//       → 다섯 가지 정다면체(이름/모인 면·왜 5가지뿐일까·선 이어 쌓기·접어 쌓기·정리 표)
//       → 쌍뿔·전개도 → 도전(면×변÷2·쌍대 관계·오일러 공식·원과 등분점)

// ================= 도형 만들기 =================
var PHI = (1 + Math.sqrt(5)) / 2;
function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function rotTo(V, a, b) {
  a = norm(a); b = norm(b);
  var k = cross(a, b), s = Math.hypot(k[0], k[1], k[2]), c = dot(a, b);
  if (s < 1e-9) return c > 0 ? V : V.map(function (v) { return [v[0], -v[1], -v[2]]; });
  k = [k[0] / s, k[1] / s, k[2] / s];
  return V.map(function (v) {
    var kv = cross(k, v), kd = dot(k, v);
    return [0, 1, 2].map(function (i) { return v[i] * c + kv[i] * s + k[i] * kd * (1 - c); });
  });
}
function hull(V) {
  var n = V.length, seen = {}, F = [], eps = 1e-6;
  for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) for (var k = j + 1; k < n; k++) {
    var nv = cross(vsub(V[j], V[i]), vsub(V[k], V[i])), l = Math.hypot(nv[0], nv[1], nv[2]);
    if (l < 1e-9) continue;
    nv = [nv[0] / l, nv[1] / l, nv[2] / l];
    var d = dot(nv, V[i]), pos = 0, neg = 0, on = [];
    for (var p = 0; p < n; p++) { var s = dot(nv, V[p]) - d; if (s > eps) pos++; else if (s < -eps) neg++; else on.push(p); }
    if (pos && neg) continue;
    var key = on.join(','); if (seen[key]) continue; seen[key] = 1;
    var cen = [0, 0, 0]; on.forEach(function (q) { cen[0] += V[q][0] / on.length; cen[1] += V[q][1] / on.length; cen[2] += V[q][2] / on.length; });
    var u = norm(vsub(V[on[0]], cen)), w = cross(nv, u);
    on.sort(function (a, b) { var A = vsub(V[a], cen), B = vsub(V[b], cen); return Math.atan2(dot(A, w), dot(A, u)) - Math.atan2(dot(B, w), dot(B, u)); });
    F.push(on);
  }
  return F;
}
function snapLevels(V) {
  var ys = V.map(function (v) { return v[1]; }).sort(function (a, b) { return a - b; }), lv = [];
  ys.forEach(function (y) { if (!lv.length || y - lv[lv.length - 1] > 1e-4) lv.push(y); });
  return V.map(function (v) { var y = lv.reduce(function (b, c) { return Math.abs(c - v[1]) < Math.abs(b - v[1]) ? c : b; }); return [v[0], y, v[2]]; });
}
function polyFrom(V, up, size) {
  if (up === 'face') { var F0 = hull(V)[0], c0 = [0, 0, 0]; F0.forEach(function (k) { c0[0] += V[k][0]; c0[1] += V[k][1]; c0[2] += V[k][2]; }); up = c0; }
  if (up) V = rotTo(V, up, [0, 1, 0]);
  var r = 0; V.forEach(function (v) { r = Math.max(r, Math.hypot(v[0], v[1], v[2])); });
  V = snapLevels(V.map(function (v) { return [v[0] / r * size, v[1] / r * size, v[2] / r * size]; }));
  var M = finish(convex(V, hull(V)));
  M.c = [0, 0, 0]; M.R = size * 1.02; return prep(M);
}
function bipyr(n) {
  var rr = 1 / (2 * Math.sin(Math.PI / n)), h = Math.sqrt(Math.max(0.01, 1 - rr * rr)), V = [[0, h, 0], [0, -h, 0]];
  for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; V.push([rr * Math.cos(a), 0, rr * Math.sin(a)]); }
  return V;
}
function kite10V() {
  var c36 = Math.cos(Math.PI / 5), h = 0.15, H = h * (1 + c36) / (1 - c36);
  var V = [[0, H, 0], [0, -H, 0]];
  for (var i = 0; i < 5; i++) {
    var a = i * 2 * Math.PI / 5, b = (i + 0.5) * 2 * Math.PI / 5;
    V.push([Math.cos(a), h, Math.sin(a)]);
    V.push([Math.cos(b), -h, Math.sin(b)]);
  }
  return V;
}
function prismV(n, r, h) {
  var p = regular(n, r), V = [];
  p.forEach(function (q) { V.push([q[0], -h / 2, q[1]]); });
  p.forEach(function (q) { V.push([q[0], h / 2, q[1]]); });
  return V;
}
var SOLID_DEF = {
  tetra: { name: '정사면체', face: '정삼각형', q: 3, reg: true, dual: 'tetra', floors: 2, floorDesc: '1층 삼각형 · 2층 점 하나 → <b>2층</b> (삼각뿔)', V: function () { return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]; }, up: [1, 1, 1] },
  cube: { name: '정육면체', face: '정사각형', q: 3, reg: true, dual: 'octa', floors: 2, floorDesc: '1층 사각형 · 2층 사각형 → <b>2층</b> (사각기둥)', V: function () { var V = []; [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) { V.push([x, y, z]); }); }); }); return V; } },
  octa: { name: '정팔면체', face: '정삼각형', q: 4, reg: true, dual: 'cube', floors: 3, floorDesc: '1층 점 · 2층 사각형 · 3층 점 → <b>3층</b>', V: function () { return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; } },
  dodeca: { name: '정십이면체', face: '정오각형', q: 3, reg: true, dual: 'icosa', floors: 4, floorDesc: '1층 오각형 · 2층 엇갈린 점 5개 · 3층 엇갈린 점 5개 · 4층 오각형 → <b>4층</b>', up: 'face', V: function () {
    var V = [], a = 1 / PHI; [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) { V.push([x, y, z]); }); }); });
    [-1, 1].forEach(function (s) { [-1, 1].forEach(function (t) { V.push([0, s * a, t * PHI], [s * a, t * PHI, 0], [s * PHI, 0, t * a]); }); }); return V; } },
  icosa: { name: '정이십면체', face: '정삼각형', q: 5, reg: true, dual: 'dodeca', floors: 4, floorDesc: '1층 점 · 2층 오각형 · 3층 엇갈린 오각형 · 4층 점 → <b>4층</b>', up: [0, 1, PHI], V: function () {
    var V = []; [-1, 1].forEach(function (s) { [-1, 1].forEach(function (t) { V.push([0, s, t * PHI], [s, t * PHI, 0], [s * PHI, 0, t]); }); }); return V; } },
  bi3: { name: '삼각쌍뿔', face: '정삼각형', whyV: '면은 모두 합동인 정삼각형이지만, 꼭짓점에 모인 면이 <b>3개인 곳과 4개인 곳</b>이 섞여 있어요.', V: function () { return bipyr(3); } },
  bi5: { name: '오각쌍뿔', face: '정삼각형', whyV: '면은 모두 합동인 정삼각형이지만, 꼭짓점에 모인 면이 <b>4개인 곳과 5개인 곳</b>이 섞여 있어요.', V: function () { return bipyr(5); } },
  cuboid: { name: '직육면체', face: '직사각형', whyF: '꼭짓점마다 면이 3개씩 모이지만, 면이 <b>직사각형</b>이라 정다각형이 아니고 모양도 서로 달라요.', V: function () { var V = []; [-1.5, 1.5].forEach(function (x) { [-0.8, 0.8].forEach(function (y) { [-1, 1].forEach(function (z) { V.push([x, y, z]); }); }); }); return V; } },
  hexEq: { name: '육각기둥', face: '정육각형 · 정사각형', whyF: '면이 모두 정다각형이지만 <b>정육각형과 정사각형</b> 두 가지가 섞여 있어서 합동이 아니에요.', V: function () { return prismV(6, 1, 1); } },
  triEq: { name: '삼각기둥', face: '정삼각형 · 정사각형', whyF: '면이 모두 정다각형이지만 <b>정삼각형과 정사각형</b> 두 가지가 섞여 있어서 합동이 아니에요.', V: function () { return prismV(3, 1, Math.sqrt(3)); } },
  pentPrism: { name: '오각기둥', face: '정오각형 · 직사각형', whyF: '밑면은 정오각형이지만 옆면이 <b>직사각형</b>이라 모든 면이 합동인 정다각형이 아니에요.', V: function () { return prismV(5, 1, 1.55); } },
  pentEq: { name: '정다각형 오각기둥', face: '정오각형 · 정사각형', whyF: '면이 모두 정다각형(정오각형·정사각형)이지만 <b>두 가지 모양</b>이 섞여 있어 <b>합동</b>이 아니에요.', V: function () { return prismV(5, 1, 2 * Math.sin(Math.PI / 5)); } },
  kite10: { name: '연꼴 10면체 (주사위)', face: '연꼴 사각형', whyF: '모든 면이 <b>합동인 연꼴 사각형</b>이지만, 변의 길이와 내각이 달라 <b>정다각형</b>이 아니에요.', V: function () { return kite10V(); } }
};
var REG5 = ['tetra', 'cube', 'octa', 'dodeca', 'icosa'];
var SOLID_CACHE = {};
function solidOf(key) { if (!SOLID_CACHE[key]) { var D = SOLID_DEF[key]; SOLID_CACHE[key] = polyFrom(D.V(), D.up, 1.15); } return SOLID_CACHE[key]; }

// 각 면의 중심을 꼭짓점으로 삼아 내접하는 쌍대 정다면체를 생성한다
function dualOf(key) {
  var M = solidOf(key);
  if (M._DUAL) return M._DUAL;
  var cens = M.F.map(function (f) {
    var c = [0, 0, 0];
    f.forEach(function (v) { c[0] += M.V[v][0] / f.length; c[1] += M.V[v][1] / f.length; c[2] += M.V[v][2] / f.length; });
    return c;
  });
  var DM = finish(convex(cens, hull(cens)));
  DM.c = [0, 0, 0]; DM.R = M.R;
  return (M._DUAL = prep(DM));
}

// ================= 꼭짓점 정면(+Z) 정렬 애니메이션 (대칭성 관찰용) =================
function rodr(u, th) {
  var c = Math.cos(th), s = Math.sin(th), q = 1 - c, x = u[0], y = u[1], z = u[2];
  return [q * x * x + c, q * x * y - s * z, q * x * z + s * y, q * x * y + s * z, q * y * y + c, q * y * z - s * x, q * x * z - s * y, q * y * z + s * x, q * z * z + c];
}
function attachAlign(S) {
  var pill = S.add('align-pill', '꼭짓점 정면 정렬 · 대칭성 보기');
  var animA = null, pillT = 0;
  var origTick = S.tick;
  S.el.addEventListener('pointerdown', function () { animA = null; });
  S.alignTo = function (M, vi) {
    if (!M || vi < 0 || vi >= M.V.length) return;
    var v = M.V[vi], rot = rotFn(S.mat);
    var u = norm(rot(v[0] - M.c[0], v[1] - M.c[1], v[2] - M.c[2]));
    var ax = cross(u, [0, 0, 1]), sl = Math.hypot(ax[0], ax[1], ax[2]), c = Math.max(-1, Math.min(1, u[2]));
    var axis = sl < 1e-6 ? [0, 1, 0] : [ax[0] / sl, ax[1] / sl, ax[2] / sl];
    var ang = sl < 1e-6 ? (c > 0 ? 0 : Math.PI) : Math.atan2(sl, c);
    S.spin = false;
    animA = { start: S.mat.slice(), axis: axis, ang: ang, t0: performance.now(), dur: 450 };
    pill.textContent = '정면 정렬 · 모인 면 ' + M.VF[vi].length + '개 (회전 대칭)';
    pill.classList.add('on');
    clearTimeout(pillT);
    pillT = setTimeout(function () { pill.classList.remove('on'); }, 2400);
  };
  S.tick = function (dt) {
    if (animA) {
      var x = Math.min(1, (performance.now() - animA.t0) / animA.dur);
      var e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      S.mat = matMul(rodr(animA.axis, animA.ang * e), animA.start);
      if (x >= 1) animA = null;
    }
    return origTick(dt);
  };
  return S;
}

// ================= 모양별 면 색칠 · 모인 면 수별 꼭짓점 색칠 =================
var FACE_PAL = ['#f59f45', '#4dabf7', '#51cf66', '#cc5de8'];
var VERT_PAL = ['#e8590c', '#1c7ed6', '#2b8a3e'];

function faceShapeInfo(M) {
  if (M._FSI) return M._FSI;
  var sigs = M.F.map(function (f) {
    var lens = f.map(function (a, j) {
      var b = f[(j + 1) % f.length], p = M.V[a], q = M.V[b];
      return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]).toFixed(2);
    }).sort();
    return f.length + ':' + lens.join(',');
  });
  var cnt = {};
  sigs.forEach(function (s) { cnt[s] = (cnt[s] || 0) + 1; });
  var ord = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
  var cols = sigs.map(function (s) { return FACE_PAL[ord.indexOf(s) % FACE_PAL.length]; });
  return (M._FSI = { colors: cols, kinds: ord.length, counts: ord.map(function (s) { return cnt[s]; }) });
}
function vertDegInfo(M) {
  if (M._VDI) return M._VDI;
  var degs = M.V.map(function (v, i) { return M.VF[i].length; });
  var cnt = {};
  degs.forEach(function (d) { cnt[d] = (cnt[d] || 0) + 1; });
  var ord = Object.keys(cnt).map(Number).sort(function (a, b) { return cnt[b] - cnt[a] || a - b; });
  var cols = degs.map(function (d) { return VERT_PAL[ord.indexOf(d) % VERT_PAL.length]; });
  return (M._VDI = { degs: degs, colors: cols, unique: ord });
}
function frontVertexOfDeg(M, mat, deg) {
  var rot = rotFn(mat), best = -1, bz = -1e9;
  M.V.forEach(function (v, i) {
    if (deg && M.VF[i].length !== deg) return;
    var r = rot(v[0] - M.c[0], v[1] - M.c[1], v[2] - M.c[2]);
    if (r[2] > bz) { bz = r[2]; best = i; }
  });
  return best;
}

function drawSolidStyled(cv, M, mat, frac, opts, col) {
  opts = opts || {};
  var W = cv._w, H = cv._h, d = cv._d, ctx = cv.getContext('2d');
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
  if (!opts.faceMode && !opts.vertMode && opts.fanVi == null) {
    render(cv, M, mat, 0, frac, 3, col);
    return;
  }
  var rot = rotFn(mat), sc = Math.min(W, H) * frac / M.R, ox = W / 2, oy = H / 2;
  var P = M.V.map(function (v) { var r = rot(v[0] - M.c[0], v[1] - M.c[1], v[2] - M.c[2]); return { x: ox + r[0] * sc, y: oy - r[1] * sc, z: r[2] }; });
  var NN = M.N.map(function (n) { return rot(n[0], n[1], n[2]); });
  var front = NN.map(function (n) { return n[2] > 0; });

  var fanIds = [], fanLimit = opts.fanCount == null ? 99 : opts.fanCount;
  if (opts.fanVi != null && opts.fanVi >= 0) {
    fanIds = M.VF[opts.fanVi].slice();
    var c0 = P[opts.fanVi];
    fanIds.sort(function (a, b) {
      function ang(fi) { var x = 0, y = 0; M.F[fi].forEach(function (v) { x += P[v].x; y += P[v].y; }); return Math.atan2(y / M.F[fi].length - c0.y, x / M.F[fi].length - c0.x); }
      return ang(a) - ang(b);
    });
    fanIds = fanIds.slice(0, Math.max(0, fanLimit));
  }
  var fsi = opts.faceMode ? faceShapeInfo(M) : null;
  var vdi = opts.vertMode ? vertDegInfo(M) : null;

  var facesSpec = M.F.map(function (f, i) {
    if (fsi) return [fsi.colors[i], front[i] ? 0.86 : 0.3];
    if (fanIds.indexOf(i) >= 0) return [col.face, front[i] ? 0.72 : 0.25];
    return ['rgb(' + col.base.join(',') + ')', front[i] ? 0.55 : 0.16];
  });

  if (use3d(cv)) {
    var segs = [];
    M.E.forEach(function (e) {
      var vis = e.f.some(function (g) { return front[g]; });
      segs.push({ a: M.V[e.a], b: M.V[e.b], color: col.fg, w: vis ? 2.8 : 1.8, dash: !vis, alpha: vis ? 1 : 0.45 });
    });
    G3.drawStyled(cv, { M: M, mat: mat, frac: frac, faces: facesSpec, segs: segs });
  } else {
    if (typeof G3 !== 'undefined' && G3 && cv._box) G3.hide();
    var order = [];
    M.F.forEach(function (f, i) {
      var z = 0; f.forEach(function (k) { z += P[k].z; });
      order.push([front[i] ? 1 : 0, z / f.length, i]);
    });
    order.sort(function (a, b) { return (a[0] - b[0]) || (a[1] - b[1]); });
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    order.forEach(function (o) {
      var i = o[2], f = M.F[i], spec = facesSpec[i];
      var n = NN[i], sg = front[i] ? 1 : -1;
      var lam = Math.max(0, sg * (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]));
      ctx.beginPath();
      f.forEach(function (v, j) { j ? ctx.lineTo(P[v].x, P[v].y) : ctx.moveTo(P[v].x, P[v].y); });
      ctx.closePath();
      ctx.fillStyle = spec[0];
      ctx.globalAlpha = spec[1] * (0.78 + 0.22 * lam);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    M.E.forEach(function (e) {
      var vis = e.f.some(function (g) { return front[g]; });
      ctx.beginPath(); ctx.moveTo(P[e.a].x, P[e.a].y); ctx.lineTo(P[e.b].x, P[e.b].y);
      ctx.strokeStyle = col.fg; ctx.lineWidth = vis ? 2.8 : 1.8;
      ctx.setLineDash(vis ? [] : [6, 5]); ctx.globalAlpha = vis ? 1 : 0.4;
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    });
  }

  if (fanIds.length) {
    ctx.font = '700 18px ' + css('--display'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    fanIds.forEach(function (fi, idx) {
      var cx = 0, cy = 0; M.F[fi].forEach(function (v) { cx += P[v].x; cy += P[v].y; });
      cx /= M.F[fi].length; cy /= M.F[fi].length;
      ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fillStyle = col.face; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = col.panel; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillText(String(idx + 1), cx, cy + 1);
    });
  }
  if (vdi) {
    var vOrd = M.V.map(function (v, i) { return [P[i].z, i]; }).sort(function (a, b) { return a[0] - b[0]; });
    ctx.font = '700 14px ' + css('--display'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    vOrd.forEach(function (vo) {
      var i = vo[1], q = P[i], fr = q.z > -0.15;
      ctx.beginPath(); ctx.arc(q.x, q.y, fr ? 12 : 8, 0, Math.PI * 2);
      ctx.fillStyle = vdi.colors[i]; ctx.globalAlpha = fr ? 1 : 0.45; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = col.panel; ctx.stroke();
      if (fr) { ctx.fillStyle = '#fff'; ctx.fillText(String(vdi.degs[i]), q.x, q.y + 1); }
      ctx.globalAlpha = 1;
    });
  }
  if (opts.fanVi != null && opts.fanVi >= 0) {
    var fv = P[opts.fanVi];
    ctx.beginPath(); ctx.arc(fv.x, fv.y, 12, 0, Math.PI * 2);
    ctx.fillStyle = col.vertex; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col.panel; ctx.stroke();
  }
}

function DualStage(holder) {
  var wrap = el('div', 'duo-stage');
  holder.appendChild(wrap);
  var S1 = attachAlign(Stage(wrap, 'yes-box')), S2 = attachAlign(Stage(wrap, 'no-box'));
  S1.cv._box = null; S2.cv._box = null;
  S2.el.querySelector('.stage-ctrls').hidden = true;
  S2.el.querySelector('.hint').textContent = '어느 쪽을 돌려도 함께 돌아요 · 꼭짓점 더블클릭: 정면 정렬';
  function syncFrom(src, dst) {
    dst.mat = src.mat.slice(); dst.yaw = src.yaw; dst.pitch = src.pitch;
    dst.spin = src.spin; dst.lockAxis = src.lockAxis;
  }
  S1.el.addEventListener('pointermove', function () { syncFrom(S1, S2); });
  S2.el.addEventListener('pointermove', function () { syncFrom(S2, S1); });
  S1.el.addEventListener('pointerdown', function () { S2.spin = false; });
  S2.el.addEventListener('pointerdown', function () { S1.spin = false; });
  var origLevel = S1.el.querySelector('.stage-level').onclick;
  S1.el.querySelector('.stage-level').onclick = function () { origLevel(); syncFrom(S1, S2); };
  var origReset = S1.el.querySelector('.stage-reset').onclick;
  S1.el.querySelector('.stage-reset').onclick = function () { origReset(); syncFrom(S1, S2); };
  var origLock = S1.el.querySelector('.stage-lock input').onchange;
  S1.el.querySelector('.stage-lock input').onchange = function () { origLock(); S2.lockAxis = S1.lockAxis; };
  return {
    el: wrap, S1: S1, S2: S2,
    reset: function (p) { S1.reset(p); syncFrom(S1, S2); },
    tick: function (dt) {
      var a = S1.tick(dt);
      if (S1.spin) { S2.mat = S1.mat.slice(); S2.yaw = S1.yaw; S2.pitch = S1.pitch; S2.spin = S1.spin; }
      else { S2.tick(dt); }
      var b = fit(S2.cv);
      return a || b;
    }
  };
}

// ================= 층 나누기 =================
function levelsOf(M, lf) {
  var ck = lf ? '_LVf' : '_LV';
  if (M[ck]) return M[ck];
  var ys = []; M.V.forEach(function (v) { if (ys.indexOf(v[1]) < 0) ys.push(v[1]); }); ys.sort(function (a, b) { return a - b; });
  var K = ys.length, lvl = M.V.map(function (v) { return ys.indexOf(v[1]) + 1; });
  var stepL = lf ? function (k) { return 2 * k - 1; } : function (k) { return k === 1 ? 1 : 2 * k - 2; };
  var stepB = lf ? function (k) { return 2 * k; } : function (k) { return 2 * k + 1; };
  var vL = lvl.map(stepL);
  var eL = M.E.map(function (e) { var a = lvl[e.a], b = lvl[e.b]; return a === b ? stepL(a) : stepB(Math.min(a, b)); });
  var fL = M.F.map(function (f, i) {
    var ls = f.map(function (v) { return lvl[v]; });
    if (ls.every(function (x) { return x === ls[0]; })) return stepL(ls[0]);
    return Math.max.apply(null, M.FE[i].map(function (ei) { return eL[ei]; }));
  });
  var max = lf ? stepL(K) : stepB(K - 1), steps = [], col = {};
  for (var s = 1; s <= max; s++) {
    var isB = lf ? s % 2 === 0 : s >= 3 && s % 2 === 1, k = lf ? (isB ? s / 2 : (s + 1) / 2) : isB ? (s - 1) / 2 : (s === 1 ? 1 : s / 2 + 1);
    var nV = vL.filter(function (x) { return x === s; }).length, nE = eL.filter(function (x) { return x === s; }).length, nF = fL.filter(function (x) { return x === s; }).length;
    var shape = isB ? '' : nV === 1 ? '점' : nE === 0 ? '점 ' + nV + '개' : NAMES[nV] ? NAMES[nV] + '형' : nV + '각형';
    steps.push({ s: s, between: isB, name: isB ? k + '·' + (k + 1) + '층 사이' : k + '층', shape: shape, v: nV, e: nE, f: nF, cls: isB ? 'l2' : (k % 2 ? 'l1' : 'l3') });
    col[s] = isB ? '232, 89, 12' : (k % 2 ? '28, 126, 214' : '112, 72, 232');
  }
  var lvCount = []; for (var k2 = 1; k2 <= K; k2++) lvCount[k2] = lvl.filter(function (x) { return x === k2; }).length;
  steps.forEach(function (st) { if (st.between) { var k3 = lf ? st.s / 2 : (st.s - 1) / 2, a = lvCount[k3], b = lvCount[k3 + 1]; st.zig = a > 1 && b > 1 && st.e > Math.max(a, b); } });
  return (M[ck] = { vL: vL, eL: eL, fL: fL, col: col, max: max, steps: steps, K: K, ys: ys, lvl: lvl });
}

// ================= 꼭짓점 선택 + 더블클릭 정면 정렬 =================
function projector(cv, M, mat, frac) {
  var W = cv._w, H = cv._h, sc = Math.min(W, H) * frac / M.R, rot = rotFn(mat);
  return function (p) { var r = rot(p[0] - M.c[0], p[1] - M.c[1], p[2] - M.c[2]); return { x: W / 2 + r[0] * sc, y: H / 2 - r[1] * sc, z: r[2] }; };
}
function drawVertexFaces(cv, M, mat, frac, vi, col) {
  var ids = vi >= 0 ? M.VF[vi].slice() : [];
  if (ids.length) {
    var P = projector(cv, M, mat, frac), c = P(M.V[vi]);
    ids.sort(function (a, b) {
      function ang(fi) { var x = 0, y = 0; M.F[fi].forEach(function (v) { var q = P(M.V[v]); x += q.x; y += q.y; }); return Math.atan2(y / M.F[fi].length - c.y, x / M.F[fi].length - c.x); }
      return ang(a) - ang(b);
    });
  }
  drawCount(cv, M, mat, 0, frac, 'face', ids, col);
  if (vi < 0) return;
  var ctx = cv.getContext('2d'), q = projector(cv, M, mat, frac)(M.V[vi]);
  ctx.beginPath(); ctx.arc(q.x, q.y, 11, 0, Math.PI * 2); ctx.fillStyle = col.vertex; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col.panel; ctx.stroke();
}
function topVertex(M, mat) {
  var rot = rotFn(mat), best = 0, by = -1e9;
  M.V.forEach(function (v, i) { var r = rot(v[0] - M.c[0], v[1] - M.c[1], v[2] - M.c[2]); if (r[2] > -0.2 && r[1] > by) { by = r[1]; best = i; } });
  return best;
}
function VertexPicker(S, getM, frac) {
  if (!S.alignTo) attachAlign(S);
  var hEl = S.el.querySelector('.hint');
  if (hEl && hEl.textContent.indexOf('더블클릭') < 0) hEl.textContent = '끌어서 회전 · 꼭짓점 클릭: 면 세기 · 더블클릭: 정면 정렬(대칭성)';
  var P = { vi: -1 }, lastId = -1, lastT = 0;
  S.onTap = function (x, y) {
    var M = getM(); if (!M) return;
    var id = pickAt(S.cv, M, S.mat, 0, frac, 'vertex', x, y);
    if (id < 0) return;
    var now = performance.now();
    var isDbl = (id === lastId && now - lastT < 450);
    lastId = id; lastT = now;
    P.vi = id; S.spin = false;
    if (isDbl) S.alignTo(M, id);
    if (P.onPick) P.onPick(id, isDbl);
  };
  S.el.addEventListener('dblclick', function (e) {
    if (e.target.closest('button, input, label')) return;
    var M = getM(); if (!M) return;
    var r = S.cv.getBoundingClientRect();
    var id = pickAt(S.cv, M, S.mat, 0, frac, 'vertex', e.clientX - r.left, e.clientY - r.top);
    if (id >= 0) { P.vi = id; S.alignTo(M, id); if (P.onPick) P.onPick(id, true); }
  });
  P.reset = function () { P.vi = -1; lastId = -1; };
  P.ensure = function () { var M = getM(); if (P.vi < 0 && M) P.vi = topVertex(M, S.mat); return P.vi; };
  return P;
}

// ================= 장면 1: 표지 (정다면체 5개 한 화면 동시 표시) =================
function sceneCover2(main) {
  var wrap = el('div', 'cover-stack');
  wrap.innerHTML =
    '<div class="cover-top">' +
      '<div><div class="unit">Ⅶ. 입체도형의 성질</div><h1>02. 정다면체 <span>2차시</span></h1><div class="page">' + LESSON2_PAGE + '</div></div>' +
      '<div class="row"><span class="note">이 다섯 입체에는 어떤 공통점이 있을까요? (드래그: 회전 · 꼭짓점 더블클릭: 정면 정렬)</span><button type="button" id="cov-nm" class="primary">이름 보기</button></div>' +
    '</div>' +
    '<div class="cover5"></div>';
  main.appendChild(wrap);
  var grid = wrap.querySelector('.cover5'), bNm = wrap.querySelector('#cov-nm');
  var st = { showName: false };
  var items = REG5.map(function (k, idx) {
    var card = el('div', 'cover5-card', '<span class="c5-num">' + '①②③④⑤'[idx] + '</span><canvas></canvas><div class="c5-nm">?</div>');
    grid.appendChild(card);
    var cv = card.querySelector('canvas'), nmEl = card.querySelector('.c5-nm');
    var o = { k: k, card: card, cv: cv, nmEl: nmEl, mat: matFromYP(0.6 + idx * 0.35, 0.38), spin: true, drag: null, animA: null };
    card.addEventListener('pointerdown', function (e) { card.setPointerCapture(e.pointerId); o.drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false }; o.spin = false; o.animA = null; });
    card.addEventListener('pointermove', function (e) {
      if (!o.drag) return;
      if (!o.drag.moved && Math.hypot(e.clientX - o.drag.x, e.clientY - o.drag.y) < 6) return;
      o.drag.moved = true;
      var dx = e.clientX - o.drag.lx, dy = e.clientY - o.drag.ly;
      o.drag.lx = e.clientX; o.drag.ly = e.clientY;
      var dist = Math.hypot(dx, dy);
      if (dist > 0.1) o.mat = matMul(matRotAxis(dy / dist, dx / dist, dist * 0.006), o.mat);
    });
    card.addEventListener('pointerup', function () { o.drag = null; });
    card.addEventListener('pointercancel', function () { o.drag = null; });
    card.addEventListener('dblclick', function (e) {
      var M = solidOf(o.k), r = cv.getBoundingClientRect();
      var id = pickAt(cv, M, o.mat, 0, 0.4, 'vertex', e.clientX - r.left, e.clientY - r.top);
      if (id < 0) id = topVertex(M, o.mat);
      var v = M.V[id], rot = rotFn(o.mat), u = norm(rot(v[0] - M.c[0], v[1] - M.c[1], v[2] - M.c[2]));
      var ax = cross(u, [0, 0, 1]), sl = Math.hypot(ax[0], ax[1], ax[2]);
      o.spin = false;
      o.animA = { start: o.mat.slice(), axis: sl < 1e-6 ? [0, 1, 0] : [ax[0] / sl, ax[1] / sl, ax[2] / sl], ang: sl < 1e-6 ? (u[2] > 0 ? 0 : Math.PI) : Math.atan2(sl, u[2]), t0: performance.now(), dur: 420 };
    });
    return o;
  });
  function upd() {
    bNm.textContent = st.showName ? '이름 가리기' : '이름 보기';
    items.forEach(function (o, i) { o.nmEl.textContent = st.showName ? SOLID_DEF[o.k].name : '입체 ' + (i + 1); });
  }
  bNm.onclick = function () { st.showName = !st.showName; upd(); };
  upd();
  return {
    frame: function (dt, col) {
      items.forEach(function (o) {
        if (o.animA) {
          var x = Math.min(1, (performance.now() - o.animA.t0) / o.animA.dur);
          var e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
          o.mat = matMul(rodr(o.animA.axis, o.animA.ang * e), o.animA.start);
          if (x >= 1) o.animA = null;
        } else if (o.spin) {
          o.mat = matMul(o.mat, matRotY(dt * 0.00045));
        }
        if (fit(o.cv)) render(o.cv, solidOf(o.k), o.mat, 0, 0.4, 2.5, col);
      });
    },
    primary: function () { bNm.onclick(); }
  };
}

// ================= 장면 2: 정다면체 층수 퀴즈 =================
function sceneFloorQuiz2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>층수 퀴즈 — 이 정다면체는 몇 층 건물일까요?</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), big = S.add('big'), tag = S.add('tag'), stamp = S.add('stamp');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { i: 0, pick: -1, shown: false, animT0: 0 };
  var VP = VertexPicker(S, function () { return solidOf(REG5[st.i]); }, 0.42);
  VP.onPick = function () {};

  var qrow = el('div', 'row'), qBtns = [];
  REG5.forEach(function (k, i) {
    var b = el('button', 'pick mini', (i + 1) + '번');
    b.onclick = function () { load(i); };
    qrow.appendChild(b); qBtns.push(b);
  });
  panel.appendChild(qrow);
  panel.appendChild(el('p', 'lead', '롯데월드타워가 <b>123층</b> 건물인 것처럼, 정다면체도 같은 높이의 꼭짓점끼리 묶어 <b>층</b>으로 나눠 봐요.'));
  var opts = el('div', 'quiz-opts'); panel.appendChild(opts);
  var arow = el('div', 'row'), bRev = el('button', 'primary', '정답 공개'), bNext = el('button', '', '다음 도형 →');
  arow.appendChild(bRev); arow.appendChild(bNext); panel.appendChild(arow);
  var out = el('p', 'callout'); out.hidden = true; panel.appendChild(out);

  var CHOICES = [2, 3, 4, 5];
  function load(i) { st.i = i; st.pick = -1; st.shown = false; VP.reset(); S.reset(0.32); upd(); }
  function upd() {
    var k = REG5[st.i], D = SOLID_DEF[k];
    qBtns.forEach(function (b, i) { b.classList.toggle('sel', i === st.i); });
    tag.textContent = D.name;
    big.innerHTML = st.shown ? '<span class="layer-badge l1">정답 · ' + D.floors + '층</span>' : '';
    if (st.shown) {
      stamp.className = 'stamp yes'; stamp.textContent = D.floors + '층 건물!';
    } else {
      stamp.className = 'stamp'; stamp.textContent = '';
    }
    opts.innerHTML = CHOICES.map(function (n, idx) {
      var cls = 'qopt';
      if (st.shown) cls += (n === D.floors ? ' ok' : (st.pick === n ? ' no' : ''));
      else if (st.pick === n) cls += ' sel';
      return '<button type="button" class="' + cls + '" data-n="' + n + '">' + (idx + 1) + '. ' + n + '층</button>';
    }).join('');
    bRev.textContent = st.shown ? '정답 가리기' : '정답 공개';
    out.hidden = !st.shown;
    if (st.shown) out.innerHTML = '<b>' + D.name + '</b>: ' + D.floorDesc;
  }
  opts.addEventListener('click', function (e) { var b = e.target.closest('button[data-n]'); if (!b || st.shown) return; st.pick = Number(b.dataset.n); upd(); });
  bRev.onclick = function () { st.shown = !st.shown; if (st.shown) { st.animT0 = performance.now(); anim(stamp, 'pop'); } upd(); };
  bNext.onclick = function () { load((st.i + 1) % REG5.length); };
  load(0);
  return {
    frame: function (dt, col) {
      if (!S.tick(dt)) return;
      var M = solidOf(REG5[st.i]);
      if (st.shown) {
        var LV = levelsOf(M);
        drawLayersG(S.cv, M, LV, LV.max, st.animT0, S.mat, 0, 0.42, col, false);
        var ctx = S.cv.getContext('2d'), P = projector(S.cv, M, S.mat, 0.42);
        ctx.save(); ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.strokeStyle = col.muted; ctx.globalAlpha = 0.65;
        LV.ys.forEach(function (y, li) {
          var L = P([-M.R * 0.95, y, 0]), R = P([M.R * 0.95, y, 0]);
          ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.lineTo(R.x, R.y); ctx.stroke();
          ctx.font = '700 15px ' + css('--display'); ctx.fillStyle = col.edge; ctx.globalAlpha = 1;
          ctx.fillText((li + 1) + '층', R.x + 8, R.y + 5);
          ctx.globalAlpha = 0.65;
        });
        ctx.restore();
      } else {
        render(S.cv, M, S.mat, 0, 0.42, 3, col);
      }
    },
    primary: function () { if (!st.shown) bRev.onclick(); else bNext.onclick(); }
  };
}

function sceneGoal2(main) {
  main.appendChild(el('div', 'goal', '<div class="goal-lab">학습목표</div><p class="goal-txt"><b>정다면체</b>의 두 조건과 5가지뿐인 이유를 알고,<br>정다면체의 <b>구성 요소의 개수</b>를 층으로 셀 수 있다.</p><ol class="goal-map"><li>정다면체의 두 조건 <small>면 · 꼭짓점 대칭 대비</small></li><li>다섯 가지 정다면체 <small>왜 5가지 · 층으로 세기</small></li><li>쌍뿔 · 전개도 <small>생각 넓히기</small></li><li>심화 도전 <small>쌍대 관계 · 오일러 공식</small></li></ol>'));
  return {};
}

// ---- 층으로 세기 ----
function sceneLevels(cfg) {
  return function (main) {
    main.appendChild(el('div', 'scene-head', '<h2>' + cfg.title + '</h2>'));
    var two = el('div', 'two'); main.appendChild(two);
    var S = attachAlign(Stage(two)), big = S.add('big'), tag = S.add('tag');
    var panel = el('div', 'panel'); two.appendChild(panel);
    var st = { k: cfg.shapes[0], step: 1, animT0: performance.now(), rev: {} };
    VertexPicker(S, function () { return solidOf(st.k); }, 0.4);
    var krow = el('div', 'row'), kBtns = {};
    cfg.shapes.forEach(function (k) { var b = el('button', 'pick mini', SOLID_DEF[k].name); b.onclick = function () { load(k); }; krow.appendChild(b); kBtns[k] = b; });
    panel.appendChild(krow);
    if (cfg.lead) panel.appendChild(el('p', 'lead', cfg.lead));
    var lrow = el('div', 'row'), bStep = el('button', 'primary', ''), bAll = el('button', '', '모두 쌓기');
    bStep.onclick = function () { var LV = levelsOf(solidOf(st.k), cfg.lf); st.step = st.step < LV.max ? st.step + 1 : 1; if (st.step === 1) st.rev = {}; st.animT0 = performance.now(); upd(); };
    bAll.onclick = function () { st.step = levelsOf(solidOf(st.k), cfg.lf).max; st.animT0 = 0; upd(); };
    var bTop = el('button', 'pick mini', '🎯 탑뷰 (위에서 보기)');
    bTop.onclick = function () { S.spin = false; S.mat = matMul(matRotX(Math.PI / 2 - 0.16), matRotY(0.18)); };
    lrow.appendChild(bStep); lrow.appendChild(bAll); lrow.appendChild(bTop); panel.appendChild(lrow);
    var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
    var note = el('p', 'callout'); note.hidden = true; panel.appendChild(note);
    var rrow = el('div', 'row'), bRev = el('button', '', '쌓은 칸 모두 열기'); rrow.appendChild(bRev); panel.appendChild(rrow);
    if (cfg.foot) panel.appendChild(el('p', 'note', cfg.foot));
    function load(k) { st.k = k; st.step = 1; st.rev = {}; st.animT0 = performance.now(); Object.keys(kBtns).forEach(function (x) { kBtns[x].classList.toggle('sel', x === k); }); tag.textContent = SOLID_DEF[k].name; S.reset(0.38); upd(); }
    function upd() {
      var LV = levelsOf(solidOf(st.k), cfg.lf), cur = LV.steps[st.step - 1];
      bStep.textContent = st.step < LV.max ? '다음 쌓기 → (' + LV.steps[st.step].name + ')' : '처음부터 ↺';
      big.innerHTML = '<span class="layer-badge ' + cur.cls + '">' + cur.name + (cur.shape ? ' · ' + cur.shape : '') + '</span>';
      var h = '<table class="ctab layers"><tr><th></th><th class="c-vertex">꼭짓점</th><th class="c-edge">모서리</th><th class="c-face">면</th></tr>', sum = { v: [], e: [], f: [] }, allOpen = true;
      LV.steps.forEach(function (S2) {
        if (S2.s > st.step) return;
        h += '<tr' + (S2.s === st.step ? ' class="cur"' : '') + '><th><span class="layer-badge ' + S2.cls + '">' + S2.name + '</span>' + (S2.shape ? ' <small>' + S2.shape + '</small>' : '') + (S2.zig ? ' <small class="zig">엇갈림</small>' : '') + '</th>' +
          ['v', 'e', 'f'].map(function (m) { var k = S2.s + m, on = st.rev[k]; if (!on) allOpen = false; sum[m].push(S2[m]); return '<td data-k="' + k + '" class="' + (on ? 'rev' : 'q') + '">' + (on ? S2[m] : '?') + '</td>'; }).join('') + '</tr>';
      });
      var done = st.step >= LV.max && allOpen;
      h += '<tr class="sumrow"><th>합계</th>' + ['v', 'e', 'f'].map(function (m) { var t = sum[m].reduce(function (a, b) { return a + b; }, 0); return '<td>' + (done ? '<b>' + t + '</b>' : '·') + '</td>'; }).join('') + '</tr>';
      tbl.innerHTML = h + '</table>';
      var zig = LV.steps.filter(function (x) { return x.zig && x.s <= st.step; })[0];
      note.hidden = !zig;
      if (zig) note.innerHTML = '<b>' + zig.name + '</b>: 두 층의 점이 <b>엇갈려</b> 있어서 지그재그로 이어져요. 그래서 모서리가 ' + (zig.e / 2) + '개가 아니라 <b>' + zig.e + '개</b>예요.';
    }
    tbl.addEventListener('click', function (e) { var td = e.target.closest('td[data-k]'); if (!td) return; st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1; upd(); });
    bRev.onclick = function () { var LV = levelsOf(solidOf(st.k), cfg.lf), ks = []; LV.steps.forEach(function (x) { if (x.s <= st.step) ['v', 'e', 'f'].forEach(function (m) { ks.push(x.s + m); }); }); var on = ks.every(function (k) { return st.rev[k]; }); ks.forEach(function (k) { st.rev[k] = on ? 0 : 1; }); upd(); };
    load(st.k);
    return {
      frame: function (dt, col) { if (S.tick(dt)) { var M = solidOf(st.k); drawLayersG(S.cv, M, levelsOf(M, cfg.lf), st.step, st.animT0, S.mat, 0, 0.4, col, false); } },
      primary: function () { bStep.onclick(); }
    };
  };
}

// ================= 차곡차곡 쌓아 만들기: 면을 접어 올려 다음 층을 만든다 =================
function mvec(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
var T_ID = { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] };
function tAbout(u, th, p) { var m = rodr(u, th), mp = mvec(m, p); return { m: m, t: [p[0] - mp[0], p[1] - mp[1], p[2] - mp[2]] }; }
function tThen(A, B) { var bt = mvec(A.m, B.t); return { m: matMul(A.m, B.m), t: [bt[0] + A.t[0], bt[1] + A.t[1], bt[2] + A.t[2]] }; }
function tApply(T, p) { var q = mvec(T.m, p); return [q[0] + T.t[0], q[1] + T.t[1], q[2] + T.t[2]]; }
function angY(p) { var a = Math.atan2(p[2], p[0]); return (a + 2 * Math.PI) % (2 * Math.PI); }

function buildOf(M) {
  if (M._BD) return M._BD;
  var LV = levelsOf(M), lvl = LV.lvl, nF = M.F.length;
  var cen = M.F.map(function (f) { var c = [0, 0, 0]; f.forEach(function (v) { c[0] += M.V[v][0] / f.length; c[1] += M.V[v][1] / f.length; c[2] += M.V[v][2] / f.length; }); return c; });
  var ring = M.F.map(function (f) { return f.every(function (v) { return lvl[v] === 1; }) ? 0 : -1; });
  var has0 = ring.indexOf(0) >= 0, r = 0;
  if (!has0) { M.F.forEach(function (f, i) { if (f.some(function (v) { return lvl[v] === 1; })) ring[i] = 1; }); r = 1; }
  for (;;) {
    var vs = {}, any = false;
    M.F.forEach(function (f, i) { if (ring[i] === r) f.forEach(function (v) { vs[v] = 1; }); });
    M.F.forEach(function (f, i) { if (ring[i] < 0 && f.some(function (v) { return vs[v]; })) { ring[i] = r + 1; any = true; } });
    if (!any) break; r++;
  }
  var R = r;
  var par = M.F.map(function () { return -1; }), hEdge = M.F.map(function () { return -1; }), done = M.F.map(function (f, i) { return ring[i] === 0; });
  function nbrs(i) { var out = []; M.FE[i].forEach(function (ei) { M.E[ei].f.forEach(function (g) { if (g !== i) out.push({ g: g, e: ei }); }); }); return out; }
  function pick(i, cands) {
    var a0 = angY(cen[i]), best = null, bd = 1e9;
    cands.forEach(function (c) { var d = (a0 - angY(cen[c.g]) + 4 * Math.PI) % (2 * Math.PI); if (d < 1e-6) d = 2 * Math.PI - 1e-3; if (d < bd) { bd = d; best = c; } });
    return best;
  }
  for (var k = 1; k <= R; k++) {
    var mine = M.F.map(function (f, i) { return i; }).filter(function (i) { return ring[i] === k; }).sort(function (a, b) { return angY(cen[a]) - angY(cen[b]); });
    mine.forEach(function (i) { var c = pick(i, nbrs(i).filter(function (x) { return ring[x.g] === k - 1 && ring[x.g] >= 0 && done[x.g]; })); if (c) { par[i] = c.g; hEdge[i] = c.e; } });
    mine.forEach(function (i) { if (par[i] >= 0) done[i] = true; });
    if (!mine.some(function (i) { return done[i]; })) done[mine[0]] = true;
    for (var guard = 0; guard < nF; guard++) {
      var left = mine.filter(function (i) { return !done[i]; }); if (!left.length) break;
      left.forEach(function (i) { var c = pick(i, nbrs(i).filter(function (x) { return ring[x.g] === k && done[x.g]; })); if (c) { par[i] = c.g; hEdge[i] = c.e; done[i] = true; } });
    }
  }
  var hinge = M.F.map(function (f, i) {
    if (ring[i] === 0) return null;
    if (par[i] < 0) {
      var p0 = M.V[f.filter(function (v) { return lvl[v] === 1; })[0]], nc = M.N[i], down = [0, -1, 0], ax = cross(nc, down), l = Math.hypot(ax[0], ax[1], ax[2]);
      return { u: l < 1e-9 ? [1, 0, 0] : [ax[0] / l, ax[1] / l, ax[2] / l], p: p0, th: Math.acos(Math.max(-1, Math.min(1, dot(nc, down)))) };
    }
    var E = M.E[hEdge[i]], a = M.V[E.a], u = norm(vsub(M.V[E.b], a)), n1 = M.N[i], n2 = M.N[par[i]];
    return { u: u, p: a, th: Math.atan2(dot(u, cross(n1, n2)), dot(n1, n2)) };
  });
  var vRing = M.V.map(function () { return 99; }), eRing = M.E.map(function () { return 99; });
  M.F.forEach(function (f, i) { f.forEach(function (v) { vRing[v] = Math.min(vRing[v], ring[i]); }); M.FE[i].forEach(function (ei) { eRing[ei] = Math.min(eRing[ei], ring[i]); }); });
  if (!has0) M.V.forEach(function (v, i) { if (lvl[i] === 1) vRing[i] = 0; });
  var isLevel = M.E.map(function (e) { return lvl[e.a] === lvl[e.b]; });
  function layerEdge(ei, kr) { var e = M.E[ei]; return isLevel[ei] && eRing[ei] === kr && vRing[e.a] === kr && vRing[e.b] === kr; }
  function layerRows(kr) {
    var levs = []; M.V.forEach(function (v, i) { if (vRing[i] === kr && levs.indexOf(lvl[i]) < 0) levs.push(lvl[i]); }); levs.sort(function (a, b) { return a - b; });
    return levs.map(function (L) {
      var nV = 0, nE = 0; M.V.forEach(function (v, i) { if (vRing[i] === kr && lvl[i] === L) nV++; });
      M.E.forEach(function (e, ei) { if (layerEdge(ei, kr) && lvl[e.a] === L) nE++; });
      var nFf = kr === 0 ? ring.filter(function (x) { return x === 0; }).length : 0;
      return { lev: L, name: L + '층', shape: nV === 1 ? '점' : nE === 0 ? '점 ' + nV + '개' : (NAMES[nV] ? NAMES[nV] + '형' : nV + '각형'), v: nV, e: nE, f: nFf, cls: L % 2 ? 'l1' : 'l3' };
    });
  }
  var steps = [], top = 1;
  steps.push({ kind: 'layer', ring: 0, rows: layerRows(0) });
  for (k = 1; k <= R; k++) {
    var nf = ring.filter(function (x) { return x === k; }).length, ne = 0;
    M.E.forEach(function (e, ei) { if (eRing[ei] === k && !layerEdge(ei, k)) ne++; });
    var lay = layerRows(k), to = lay.map(function (x) { return x.lev; });
    var nm = to.length ? top + '층 → ' + to.join('·') + '층' : '뚜껑 닫기';
    steps.push({ kind: 'fold', ring: k, rows: [{ name: nm, shape: '면 ' + nf + '개 접기', v: 0, e: ne, f: nf, cls: 'l2' }] });
    if (lay.length) { steps.push({ kind: 'layer', ring: k, rows: lay }); top = to[to.length - 1]; }
  }
  return (M._BD = { layerEdge: layerEdge, ring: ring, par: par, hinge: hinge, R: R, steps: steps, vRing: vRing, eRing: eRing, isLevel: isLevel, lvl: lvl, has0: has0 });
}

function drawBuild(cv, M, BD, si, t, mat, view, col, ghost) {
  var ctx = cv.getContext('2d'), W = cv._w, H = cv._h, d = cv._d;
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
  if (typeof G3 !== 'undefined' && G3 && cv._box) G3.hide();
  var st = BD.steps[si], foldR = st.kind === 'fold' ? st.ring : -1, shownR = st.ring;
  var memo = {};
  function T(i) {
    if (memo[i]) return memo[i];
    var h = BD.hinge[i], res;
    if (!h || BD.ring[i] !== foldR) res = h && BD.par[i] >= 0 && BD.ring[BD.par[i]] === foldR ? T(BD.par[i]) : T_ID;
    else { var loc = tAbout(h.u, (1 - t) * h.th, h.p); res = BD.par[i] >= 0 ? tThen(T(BD.par[i]), loc) : loc; }
    return (memo[i] = res);
  }
  var rot = rotFn(mat), faces = [], rmax = M.R;
  M.F.forEach(function (f, i) {
    if (BD.ring[i] > shownR) return;
    var Ti = T(i), P3 = f.map(function (v) { return tApply(Ti, M.V[v]); });
    P3.forEach(function (p) { rmax = Math.max(rmax, Math.hypot(p[0], p[1], p[2])); });
    var nV = rot.apply(null, mvec(Ti.m, M.N[i]));
    faces.push({ i: i, P: P3.map(function (p) { return rot(p[0], p[1], p[2]); }), n: nV, moving: BD.ring[i] === foldR });
  });
  view.target = 0.42 * M.R / rmax;
  if (!view.frac) view.frac = view.target;
  view.frac += (view.target - view.frac) * 0.12;
  var sc = Math.min(W, H) * view.frac / M.R, ox = W / 2, oy = H / 2 + Math.min(W, H) * 0.04;
  function scr(r) { return { x: ox + r[0] * sc, y: oy - r[1] * sc, z: r[2] }; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (ghost) M.E.forEach(function (e) {
    var a = scr(rot.apply(null, M.V[e.a])), b = scr(rot.apply(null, M.V[e.b]));
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.setLineDash([5, 6]); ctx.strokeStyle = col.muted; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  });
  faces.forEach(function (F) { F.S = F.P.map(scr); F.z = F.P.reduce(function (s, p) { return s + p[2]; }, 0) / F.P.length; F.front = F.n[2] > 0; });
  faces.sort(function (a, b) { return (a.front - b.front) || (a.z - b.z); });
  faces.forEach(function (F) {
    var lam = Math.abs(F.n[0] * LIGHT[0] + F.n[1] * LIGHT[1] + F.n[2] * LIGHT[2]), k = 0.7 + 0.3 * lam;
    var base = F.moving ? [236, 120, 60] : [140, 172, 210];
    ctx.beginPath(); F.S.forEach(function (p, j) { j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath();
    ctx.fillStyle = 'rgb(' + base.map(function (x) { return Math.round(x * k); }).join(',') + ')';
    var solid = F.front || F.moving;
    ctx.globalAlpha = F.moving ? (F.front ? 0.8 : 0.6) : F.front ? 0.62 : 0.28; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = F.moving ? 'rgb(232, 89, 12)' : col.fg; ctx.lineWidth = F.moving ? 3.2 : 2.4;
    ctx.setLineDash(solid ? [] : [6, 6]); ctx.globalAlpha = solid ? 1 : 0.55; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  });
  var nowLayer = st.kind === 'layer' ? st.ring : -1, pop = st.kind === 'layer' ? t : 1;
  var LC = function (L) { return L % 2 ? 'rgb(28, 126, 214)' : 'rgb(112, 72, 232)'; };
  if (nowLayer >= 0) M.E.forEach(function (e, ei) {
    if (!BD.layerEdge(ei, nowLayer)) return;
    var a = scr(rot.apply(null, M.V[e.a])), b = scr(rot.apply(null, M.V[e.b]));
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * pop, a.y + (b.y - a.y) * pop); ctx.strokeStyle = LC(BD.lvl[e.a]); ctx.lineWidth = 5.5; ctx.stroke();
  });
  M.V.forEach(function (v, i) {
    var vr = BD.vRing[i]; if (vr > shownR || (st.kind === 'fold' && vr >= foldR)) return;
    var q = scr(rot.apply(null, v)), isNew = vr === nowLayer, rad = isNew ? 5 + 5 * pop : 4.5;
    ctx.beginPath(); ctx.arc(q.x, q.y, rad, 0, Math.PI * 2); ctx.fillStyle = isNew ? LC(BD.lvl[i]) : col.fg; ctx.globalAlpha = q.z > -0.05 || isNew ? 1 : 0.45; ctx.fill(); ctx.globalAlpha = 1;
    if (isNew) { ctx.lineWidth = 2.5; ctx.strokeStyle = col.panel || '#fff'; ctx.stroke(); }
  });
}

function sceneBuild(main) {
  main.appendChild(el('div', 'scene-head', '<h2>접어서 쌓기 — 면을 접어 올리면 다음 층이 생겨요</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage(two), big = S.add('big'), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'dodeca', si: 0, t: 1, play: 0, ghost: false, rev: {} }, view = {};
  var krow = el('div', 'row'), kBtns = {};
  REG5.forEach(function (k) { var b = el('button', 'pick mini', SOLID_DEF[k].name); b.onclick = function () { load(k); }; krow.appendChild(b); kBtns[k] = b; });
  panel.appendChild(krow);
  panel.appendChild(el('p', 'lead', '<b>1층</b>을 놓고 → 면을 <b>접어 올리면</b> → <b>다음 층</b>이 생겨요. 접는 도중에 멈추고 "어디서 만날까?" 물어보세요.'));
  var lrow = el('div', 'row'), bStep = el('button', 'primary', ''), bBack = el('button', '', '← 한 단계'), bGhost = el('button', '', '완성 모양 겹쳐 보기');
  lrow.appendChild(bBack); lrow.appendChild(bStep); lrow.appendChild(bGhost); panel.appendChild(lrow);
  var srow = el('div', 'row foldrow'), bPlay = el('button', '', '▶ 접기'), rng = el('input'); rng.type = 'range'; rng.min = 0; rng.max = 1000; rng.value = 1000;
  srow.appendChild(bPlay); srow.appendChild(rng); panel.appendChild(srow);
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var rrow = el('div', 'row'), bRev = el('button', '', '쌓은 칸 모두 열기'); rrow.appendChild(bRev); panel.appendChild(rrow);
  function BD() { return buildOf(solidOf(st.k)); }
  function enter(si) { st.si = si; st.t = 0; st.play = performance.now(); upd(); }
  bStep.onclick = function () { var n = BD().steps.length; if (st.si < n - 1) enter(st.si + 1); else { st.rev = {}; enter(0); } };
  bBack.onclick = function () { if (st.si > 0) { st.si--; st.t = 1; st.play = 0; upd(); } };
  bGhost.onclick = function () { st.ghost = !st.ghost; bGhost.classList.toggle('sel', st.ghost); };
  bPlay.onclick = function () { st.t = 0; st.play = performance.now(); };
  rng.oninput = function () { st.play = 0; st.t = rng.value / 1000; };
  function load(k) { st.k = k; st.rev = {}; view.frac = 0; Object.keys(kBtns).forEach(function (x) { kBtns[x].classList.toggle('sel', x === k); }); tag.textContent = SOLID_DEF[k].name; S.reset(0.5); enter(0); }
  function upd() {
    var B = BD(), cur = B.steps[st.si], last = st.si === B.steps.length - 1;
    bStep.textContent = last ? '처음부터 ↺' : '다음 → ' + (B.steps[st.si + 1].kind === 'fold' ? '접어 올리기' : B.steps[st.si + 1].rows.map(function (r) { return r.name; }).join('·'));
    bBack.disabled = st.si === 0;
    srow.style.visibility = cur.kind === 'fold' ? 'visible' : 'hidden';
    big.innerHTML = cur.rows.map(function (r) { return '<span class="layer-badge ' + r.cls + '">' + r.name + ' · ' + r.shape + '</span>'; }).join(' ');
    var h = '<table class="ctab layers"><tr><th></th><th class="c-vertex">꼭짓점</th><th class="c-edge">모서리</th><th class="c-face">면</th></tr>', sum = { v: 0, e: 0, f: 0 }, allOpen = true;
    B.steps.forEach(function (S2, j) {
      if (j > st.si) return;
      S2.rows.forEach(function (r, ri) {
        h += '<tr' + (j === st.si ? ' class="cur"' : '') + '><th><span class="layer-badge ' + r.cls + '">' + r.name + '</span> <small>' + r.shape + '</small></th>' +
          ['v', 'e', 'f'].map(function (m) { var key = j + '-' + ri + m, on = st.rev[key]; if (!on) allOpen = false; sum[m] += r[m]; return '<td data-k="' + key + '" class="' + (on ? 'rev' : 'q') + '">' + (on ? r[m] : '?') + '</td>'; }).join('') + '</tr>';
      });
    });
    var done = st.si === B.steps.length - 1 && allOpen;
    h += '<tr class="sumrow"><th>합계</th>' + ['v', 'e', 'f'].map(function (m) { return '<td>' + (done ? '<b>' + sum[m] + '</b>' : '·') + '</td>'; }).join('') + '</tr>';
    tbl.innerHTML = h + '</table>';
  }
  tbl.addEventListener('click', function (e) { var td = e.target.closest('td[data-k]'); if (!td) return; st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1; upd(); });
  bRev.onclick = function () { var B = BD(), ks = []; B.steps.forEach(function (S2, j) { if (j <= st.si) S2.rows.forEach(function (r, ri) { ['v', 'e', 'f'].forEach(function (m) { ks.push(j + '-' + ri + m); }); }); }); var on = ks.every(function (k) { return st.rev[k]; }); ks.forEach(function (k) { st.rev[k] = on ? 0 : 1; }); upd(); };
  load(st.k);
  return {
    frame: function (dt, col) {
      if (st.play) { var cur = BD().steps[st.si], dur = cur.kind === 'fold' ? 2800 : 700, x = Math.min(1, (performance.now() - st.play) / dur); st.t = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; if (x >= 1) st.play = 0; rng.value = Math.round(st.t * 1000); }
      if (S.tick(dt)) { var M = solidOf(st.k); drawBuild(S.cv, M, buildOf(M), st.si, st.t, S.mat, view, col, st.ghost); }
    },
    primary: function () { bStep.onclick(); }
  };
}

// ---- 정다각형 떠올리기 ----
var POLY4 = [
  { name: '정삼각형', pts: function () { return regular(3, 1); }, side: 1, ang: 1 },
  { name: '정사각형', pts: function () { return regular(4, 1); }, side: 1, ang: 1 },
  { name: '직사각형', pts: function () { return [[-1.25, -0.7], [1.25, -0.7], [1.25, 0.7], [-1.25, 0.7]]; }, side: 0, ang: 1 },
  { name: '마름모', pts: function () { return [[0, -1.1], [0.7, 0], [0, 1.1], [-0.7, 0]]; }, side: 1, ang: 0 }
];
function scenePolygons(main) {
  main.appendChild(el('div', 'scene-head', '<h2>초등학교에서 배운 정다각형, 기억나요?</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var box = el('div', 'stage'); box.innerHTML = '<canvas></canvas>'; two.appendChild(box);
  var cv = box.querySelector('canvas');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { rev: {} };
  panel.appendChild(el('p', 'lead', '어떤 것이 정다각형일까요? 무엇을 보고 알 수 있나요?'));
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var note = el('p', 'callout'); note.hidden = true; panel.appendChild(note);
  var row = el('div', 'row'), bAll = el('button', '', '모두 열기 / 가리기'); row.appendChild(bAll); panel.appendChild(row);
  var ROWS = [['side', '변의 길이가 모두 같다'], ['ang', '각의 크기가 모두 같다'], ['reg', '정다각형인가?']];
  function draw() {
    var h = '<table class="ctab big"><tr><th></th>' + POLY4.map(function (p) { return '<th>' + p.name + '</th>'; }).join('') + '</tr>';
    ROWS.forEach(function (r) {
      h += '<tr><th>' + r[1] + '</th>' + POLY4.map(function (p, i) { var k = i + r[0], on = st.rev[k], v = r[0] === 'reg' ? (p.side && p.ang) : p[r[0]]; return '<td data-k="' + k + '" class="' + (on ? 'rev ' + (v ? 'okc' : 'noc') : 'q') + '">' + (on ? (v ? '○' : '✕') : '?') + '</td>'; }).join('') + '</tr>';
    });
    tbl.innerHTML = h + '</table>';
    note.hidden = !(st.rev['2side'] && st.rev['3ang']);
    note.innerHTML = '정다각형이 되려면 <b>변</b>도 같고 <b>각</b>도 같아야 해요. 직사각형은 각만, 마름모는 변만 같아요.<br>그렇다면 <b>정다면체</b>는 무엇이 같아야 할까요?';
  }
  tbl.addEventListener('click', function (e) { var td = e.target.closest('td[data-k]'); if (!td) return; st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1; draw(); });
  bAll.onclick = function () { var ks = []; POLY4.forEach(function (p, i) { ROWS.forEach(function (r) { ks.push(i + r[0]); }); }); var on = ks.every(function (k) { return st.rev[k]; }); ks.forEach(function (k) { st.rev[k] = on ? 0 : 1; }); draw(); };
  draw();
  function paint(col) {
    var ctx = cv.getContext('2d'), W = cv._w, H = cv._h, d = cv._d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
    var cw = W / 2, ch = H / 2, s = Math.min(cw, ch) * 0.3;
    ctx.font = Math.max(18, Math.min(W, H) * 0.045) + 'px ' + css('--display'); ctx.textAlign = 'center';
    POLY4.forEach(function (p, i) {
      var ox = (i % 2 + 0.5) * cw, oy = (Math.floor(i / 2) + 0.45) * ch, pts = p.pts();
      ctx.beginPath(); pts.forEach(function (q, j) { var x = ox + q[0] * s, y = oy - q[1] * s; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
      ctx.fillStyle = 'rgba(' + col.base.join(',') + ',.55)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col.fg; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = col.fg; ctx.fillText(p.name, ox, oy + s * 1.55);
    });
  }
  return { frame: function (dt, col) { if (fit(cv)) paint(col); }, primary: function () { var ks = []; POLY4.forEach(function (p, i) { ROWS.forEach(function (r) { ks.push(i + r[0]); }); }); var k = ks.filter(function (x) { return !st.rev[x]; })[0]; if (k) { st.rev[k] = 1; draw(); } } };
}

// ---- 조건 ① 면을 비교해요 ----
var FACE_PAIRS = [
  { ok: 'cube', no: 'cuboid', label: '정육면체 ↔ 직육면체',
    beats: [
      { l: 0, r: 0, txt: '둘 다 면이 6개이고 꼭짓점마다 면이 3개씩 모여요. <b>무엇이 다를까요?</b>' },
      { l: 1, r: 0, txt: '왼쪽 정육면체는 면이 모두 <b>정사각형</b>이에요. 크기도 모양도 똑같아요 → <b>합동</b>!' },
      { l: 1, r: 1, txt: '오른쪽 직육면체는 면이 <span class="warn">직사각형</span>이고 색이 2~3가지로 갈라져요. 정다각형이 아니에요.' }
    ] },
  { ok: 'dodeca', no: 'pentEq', label: '정십이면체 ↔ 정다각형 오각기둥',
    beats: [
      { l: 0, r: 0, txt: '오른쪽 오각기둥은 <b>밑면이 정오각형, 옆면이 정사각형</b>으로 모든 면이 정다각형이에요. 정다면체일까요?' },
      { l: 1, r: 0, txt: '정십이면체는 모든 면이 똑같은 정오각형(1색)이에요.' },
      { l: 1, r: 1, txt: '정다각형 오각기둥은 정오각형과 정사각형 <span class="warn">두 가지 모양(2색)</span>이 섞여 있어 <b>합동</b>이 아니에요!' }
    ] },
  { ok: 'cube', no: 'hexEq', label: '정육면체 ↔ 육각기둥',
    beats: [
      { l: 0, r: 0, txt: '이번엔 육각기둥의 면이 <b>모두 정다각형</b>(정육각형 · 정사각형)이에요. 정다면체일까요?' },
      { l: 1, r: 0, txt: '정육면체는 모든 면이 한 색(똑같은 정사각형)이에요.' },
      { l: 1, r: 1, txt: '육각기둥은 정다각형이어도 모양이 <span class="warn">두 가지(2색)</span>예요! 모든 면이 <b>합동</b>이 아니에요.' }
    ] },
  { ok: 'tetra', no: 'triEq', label: '정사면체 ↔ 삼각기둥',
    beats: [
      { l: 0, r: 0, txt: '삼각기둥도 정삼각형과 정사각형, 모두 정다각형으로 되어 있어요. 정다면체일까요?' },
      { l: 1, r: 0, txt: '정사면체는 모든 면이 똑같은 정삼각형 한 가지뿐이에요.' },
      { l: 1, r: 1, txt: '삼각기둥은 정삼각형과 정사각형 <span class="warn">두 가지 모양</span>이 섞여 있어 합동이 아니에요.' }
    ] },
  { ok: 'dodeca', no: 'pentPrism', label: '정십이면체 ↔ 오각기둥',
    beats: [
      { l: 0, r: 0, txt: '오각기둥도 밑면이 정오각형이에요. 정십이면체와 무엇이 다를까요?' },
      { l: 1, r: 0, txt: '정십이면체는 모든 면이 똑같은 정오각형이에요.' },
      { l: 1, r: 1, txt: '오각기둥은 밑면만 정오각형이고 옆면은 <span class="warn">직사각형</span>이에요.' }
    ] }
];
function sceneCondFace(main) {
  main.appendChild(el('div', 'scene-head', '<h2>조건 ① 면을 비교해요 — 같은 모양은 같은 색</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var D = DualStage(two);
  var tag1 = D.S1.add('tag'), tag2 = D.S2.add('tag');
  D.S1.add('badge-ox yes', '정다면체 ○');
  D.S2.add('badge-ox no', '정다면체 ✕');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { pi: 0, bi: 0, condOpen: false };
  VertexPicker(D.S1, function () { return solidOf(FACE_PAIRS[st.pi].ok); }, 0.4);
  VertexPicker(D.S2, function () { return solidOf(FACE_PAIRS[st.pi].no); }, 0.4);

  var prow = el('div', 'row', '<span class="lab">비교 짝</span>'), pBtns = [];
  FACE_PAIRS.forEach(function (p, i) {
    var b = el('button', 'pick mini', p.label);
    b.onclick = function () { st.pi = i; st.bi = 0; D.reset(0.38); upd(); };
    prow.appendChild(b); pBtns.push(b);
  });
  panel.appendChild(prow);
  var beatEl = el('div', 'beatbox'); panel.appendChild(beatEl);
  var brow = el('div', 'row');
  var bNext = el('button', 'primary', '다음 박자 →'), bReset = el('button', '', '처음부터');
  brow.appendChild(bNext); brow.appendChild(bReset); panel.appendChild(brow);
  panel.appendChild(el('div', 'legend-row', '<span class="legend-item"><span class="sw c0"></span>같은 색 = 합동인 면</span><span class="legend-item"><span class="sw c1"></span><span class="sw c2"></span>색이 갈라짐 = 모양이 다름</span>'));
  var condBtn = el('button', 'chip poly', '조건 ① ？？？');
  var condWrap = el('div', 'conds'); condWrap.appendChild(condBtn); panel.appendChild(condWrap);
  var note = el('p', 'callout'); note.hidden = true; panel.appendChild(note);

  function upd() {
    var P = FACE_PAIRS[st.pi], B = P.beats[st.bi];
    pBtns.forEach(function (b, i) { b.classList.toggle('sel', i === st.pi); });
    tag1.textContent = SOLID_DEF[P.ok].name;
    tag2.textContent = SOLID_DEF[P.no].name;
    var dots = P.beats.map(function (_, i) { return '<i class="' + (i < st.bi ? 'done' : i === st.bi ? 'on' : '') + '"></i>'; }).join('');
    beatEl.innerHTML = '<div class="beat-meta"><span>박자 ' + (st.bi + 1) + ' / ' + P.beats.length + '</span><span class="beat-dots">' + dots + '</span></div><p class="btext">' + B.txt + '</p>';
    bNext.textContent = st.bi < P.beats.length - 1 ? '다음 박자 →' : (st.condOpen ? (st.pi < FACE_PAIRS.length - 1 ? '다음 비교 짝 →' : '처음부터 ↺') : '조건 ① 공개 →');
    condBtn.className = 'chip poly' + (st.condOpen ? ' on' : '');
    condBtn.innerHTML = st.condOpen ? '조건 ① 모든 면이 <b>합동인 정다각형</b>' : '조건 ① ？？？ (눌러서 공개)';
    note.hidden = !st.condOpen;
    note.innerHTML = '정다각형이어도 모양이 2가지 이상이면(육각기둥·삼각기둥) <b>합동</b>이 아니라서 정다면체가 아니에요.';
  }
  condBtn.onclick = function () { st.condOpen = !st.condOpen; upd(); };
  bReset.onclick = function () { st.bi = 0; upd(); };
  bNext.onclick = function () {
    var P = FACE_PAIRS[st.pi];
    if (st.bi < P.beats.length - 1) st.bi++;
    else if (!st.condOpen) st.condOpen = true;
    else { st.pi = (st.pi + 1) % FACE_PAIRS.length; st.bi = 0; D.reset(0.38); }
    upd();
  };
  D.reset(0.38); upd();
  return {
    frame: function (dt, col) {
      if (D.tick(dt)) {
        var P = FACE_PAIRS[st.pi], B = P.beats[st.bi];
        drawSolidStyled(D.S1.cv, solidOf(P.ok), D.S1.mat, 0.4, { faceMode: !!B.l }, col);
        drawSolidStyled(D.S2.cv, solidOf(P.no), D.S2.mat, 0.4, { faceMode: !!B.r }, col);
      }
    },
    primary: function () { bNext.onclick(); }
  };
}

// ---- 조건 ② 꼭짓점에 모인 면 비교 + 정면 정렬 대칭 대비 ----
var VERT_PAIRS = [
  { ok: 'octa', no: 'bi3', label: '정팔면체 ↔ 삼각쌍뿔', okDeg: 4, topDeg: 3, midDeg: 4 },
  { ok: 'icosa', no: 'bi5', label: '정이십면체 ↔ 오각쌍뿔', okDeg: 5, topDeg: 5, midDeg: 4 }
];
function sceneCondVert(main) {
  main.appendChild(el('div', 'scene-head', '<h2>조건 ② 꼭짓점에 모인 면 · 정면 대칭 대비</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var D = DualStage(two);
  var tag1 = D.S1.add('tag'), tag2 = D.S2.add('tag');
  D.S1.add('badge-ox yes', '정다면체 ○');
  D.S2.add('badge-ox no', '정다면체 ✕');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { pi: 0, bi: 0, animT0: 0, condOpen: false, alignMode: '' };
  VertexPicker(D.S1, function () { return solidOf(VERT_PAIRS[st.pi].ok); }, 0.4);
  VertexPicker(D.S2, function () { return solidOf(VERT_PAIRS[st.pi].no); }, 0.4);

  var prow = el('div', 'row', '<span class="lab">비교 짝</span>'), pBtns = [];
  VERT_PAIRS.forEach(function (p, i) {
    var b = el('button', 'pick mini', p.label);
    b.onclick = function () { st.pi = i; st.bi = 0; st.alignMode = ''; st.animT0 = performance.now(); D.reset(0.32); upd(); };
    prow.appendChild(b); pBtns.push(b);
  });
  panel.appendChild(prow);

  // 본 수업 핵심: 양쪽 꼭짓점을 정면(+Z)으로 동시 정렬해 회전 대칭성 대비!
  var srow = el('div', 'row', '<span class="lab">정면 대비</span>');
  var bTopAl = el('button', 'pick mini', '🎯 꼭대기 점 정면 비교');
  var bMidAl = el('button', 'pick mini', '🎯 옆 꼭짓점 정면 비교');
  srow.appendChild(bTopAl); srow.appendChild(bMidAl); panel.appendChild(srow);

  function alignBoth(where) {
    var P = VERT_PAIRS[st.pi], M1 = solidOf(P.ok), M2 = solidOf(P.no);
    st.alignMode = where; st.animT0 = performance.now();
    var v1 = where === 'top' ? topVertex(M1, D.S1.mat) : frontVertexOfDeg(M1, D.S1.mat, P.okDeg);
    var v2 = where === 'top' ? topVertex(M2, D.S2.mat) : frontVertexOfDeg(M2, D.S2.mat, P.midDeg);
    D.S1.alignTo(M1, v1); D.S2.alignTo(M2, v2);
    st.v1 = v1; st.v2 = v2;
    upd();
  }
  bTopAl.onclick = function () { alignBoth('top'); };
  bMidAl.onclick = function () { alignBoth('mid'); };

  var beatEl = el('div', 'beatbox'); panel.appendChild(beatEl);
  var brow = el('div', 'row');
  var bNext = el('button', 'primary', '다음 박자 →'), bReset = el('button', '', '처음부터');
  brow.appendChild(bNext); brow.appendChild(bReset); panel.appendChild(brow);
  var condBtn = el('button', 'chip solid', '조건 ② ？？？');
  var condWrap = el('div', 'conds'); condWrap.appendChild(condBtn); panel.appendChild(condWrap);

  var qDet = el('details', 'qcard');
  qDet.innerHTML = '<summary>✋ 확인 발문: 면이 모두 합동인 정삼각형인 삼각쌍뿔은 정다면체일까요?</summary><div class="opt-list" style="margin-top:8px"></div><p class="note" style="margin-top:6px"></p>';
  panel.appendChild(qDet);
  var QOPTS = [
    ['아니요 · 꼭짓점마다 모인 면의 수가 달라요', true],
    ['아니요 · 면이 합동이 아니에요', false],
    ['네 · 면이 모두 정삼각형이에요', false],
    ['네 · 꼭짓점이 5개뿐이에요', false]
  ];
  var qList = qDet.querySelector('.opt-list'), qMsg = qDet.querySelector('.note');
  QOPTS.forEach(function (o, i) {
    var b = el('button', '', o[0]);
    b.onclick = function () {
      Array.prototype.forEach.call(qList.children, function (x, j) { x.className = j === i ? (QOPTS[j][1] ? 'ok' : 'no') : ''; });
      qMsg.innerHTML = o[1] ? '<b>정답!</b> 조건 ①은 맞지만 조건 ②(각 꼭짓점에 모인 면의 수가 같다)를 어겼어요.' : '꼭대기 점과 옆 꼭짓점을 정면 비교해 보세요!';
    };
    qList.appendChild(b);
  });

  function beatsOf(P) {
    return [
      { txt: '둘 다 면이 모두 합동인 <b>정삼각형</b>이에요. 조건 ①은 둘 다 맞아요! 무엇이 다를까요?' },
      { txt: '<b>꼭대기 점</b>을 정면으로 정렬해 비교해 봐요! 왼쪽은 <b>' + P.okDeg + '방향 대칭</b>, 오른쪽은 <b>' + P.topDeg + '방향 대칭</b>!' },
      { txt: '이번엔 <b>옆 꼭짓점</b>을 정면으로 돌려 봐요! 왼쪽 ' + SOLID_DEF[P.ok].name + '는 똑같이 <b>' + P.okDeg + '개</b>, 오른쪽 ' + SOLID_DEF[P.no].name + '는 <span class="warn">' + P.midDeg + '개로 달라져요</span>!' },
      { txt: '모든 꼭짓점을 색칠해 보면 ' + SOLID_DEF[P.ok].name + '는 전부 1색, ' + SOLID_DEF[P.no].name + '만 <span class="warn">2색</span>! → 조건 ② 발견' }
    ];
  }

  function upd() {
    var P = VERT_PAIRS[st.pi], BS = beatsOf(P);
    pBtns.forEach(function (b, i) { b.classList.toggle('sel', i === st.pi); });
    bTopAl.classList.toggle('sel', st.alignMode === 'top');
    bMidAl.classList.toggle('sel', st.alignMode === 'mid');
    tag1.textContent = SOLID_DEF[P.ok].name;
    tag2.textContent = SOLID_DEF[P.no].name;
    var dots = BS.map(function (_, i) { return '<i class="' + (i < st.bi ? 'done' : i === st.bi ? 'on' : '') + '"></i>'; }).join('');
    beatEl.innerHTML = '<div class="beat-meta"><span>박자 ' + (st.bi + 1) + ' / ' + BS.length + '</span><span class="beat-dots">' + dots + '</span></div><p class="btext">' + BS[st.bi].txt + '</p>';
    bNext.textContent = st.bi < BS.length - 1 ? '다음 박자 →' : (st.condOpen ? '처음부터 ↺' : '조건 ② 공개 →');
    condBtn.className = 'chip solid' + (st.condOpen ? ' on' : '');
    condBtn.innerHTML = st.condOpen ? '조건 ② 각 꼭짓점에 <b>모인 면의 개수가 같다</b>' : '조건 ② ？？？ (눌러서 공개)';
  }
  condBtn.onclick = function () { st.condOpen = !st.condOpen; upd(); };
  bReset.onclick = function () { st.bi = 0; st.alignMode = ''; st.animT0 = performance.now(); D.reset(0.32); upd(); };
  bNext.onclick = function () {
    if (st.bi < 3) {
      st.bi++;
      if (st.bi === 1) alignBoth('top');
      else if (st.bi === 2) alignBoth('mid');
      else { st.alignMode = ''; D.reset(0.32); upd(); }
    } else if (!st.condOpen) { st.condOpen = true; upd(); }
    else bReset.onclick();
  };
  D.reset(0.32); upd();
  return {
    frame: function (dt, col) {
      if (D.tick(dt)) {
        var P = VERT_PAIRS[st.pi], M1 = solidOf(P.ok), M2 = solidOf(P.no);
        var cnt = Math.floor((performance.now() - st.animT0) / 360) + 1;
        var o1 = {}, o2 = {};
        if (st.alignMode) {
          o1.fanVi = st.v1; o1.fanCount = Math.min(P.okDeg, cnt);
          o2.fanVi = st.v2; o2.fanCount = Math.min(st.alignMode === 'top' ? P.topDeg : P.midDeg, cnt);
        } else if (st.bi === 3) {
          o1.vertMode = true; o2.vertMode = true;
        }
        drawSolidStyled(D.S1.cv, M1, D.S1.mat, 0.4, o1, col);
        drawSolidStyled(D.S2.cv, M2, D.S2.mat, 0.4, o2, col);
      }
    },
    primary: function () { bNext.onclick(); }
  };
}

// ---- 정다면체의 뜻 ----
function sceneDefine2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>정다면체의 뜻</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { open: {}, k: 0, t: 0 };
  VertexPicker(S, function () { return solidOf(REG5[st.k]); }, 0.42);
  var PARTS = [['a', '합동인 정다각형'], ['b', '꼭짓점'], ['c', '면의 개수']];
  var sent = el('div', 'sent big2'); panel.appendChild(sent);
  var row = el('div', 'row'), bReset = el('button', '', '빈칸 다시 가리기'); row.appendChild(bReset); panel.appendChild(row);
  panel.appendChild(el('p', 'callout', '<b>① 합동인 정다각형</b>과 <b>② 꼭짓점마다 모인 면의 수가 같음</b> — 둘 다 ○일 때만 정다면체예요.<br>정다면체는 <b>정사면체 · 정육면체 · 정팔면체 · 정십이면체 · 정이십면체</b>, 이 <b>다섯 가지뿐</b>이에요.'));
  function chip(id) { var on = st.open[id], txt = PARTS.filter(function (p) { return p[0] === id; })[0][1]; return '<button class="chip poly' + (on ? ' on' : '') + '" data-id="' + id + '">' + (on ? txt : '？？？') + '</button>'; }
  function draw() { sent.innerHTML = '각 면이 모두 ' + chip('a') + '이고,<br>각 ' + chip('b') + '에 모인 ' + chip('c') + '가 같은 다면체를 <b class="c-edge">정다면체</b>라고 해요.'; }
  sent.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; st.open[b.dataset.id] = !st.open[b.dataset.id]; draw(); });
  bReset.onclick = function () { st.open = {}; draw(); };
  draw(); tag.textContent = SOLID_DEF[REG5[0]].name; S.reset(0.42);
  return {
    frame: function (dt, col) { st.t += dt; if (st.t > 3000 && S.spin) { st.t = 0; st.k = (st.k + 1) % 5; tag.textContent = SOLID_DEF[REG5[st.k]].name; } if (S.tick(dt)) render(S.cv, solidOf(REG5[st.k]), S.mat, 0, 0.42, 3, col); },
    primary: function () { var nx = PARTS.filter(function (p) { return !st.open[p[0]]; })[0]; if (nx) { st.open[nx[0]] = true; draw(); } }
  };
}

// ---- 처음 보는 입체 적용 판정 ----
var APPLY_POOL = [
  { k: 'tetra', ans: 0 }, { k: 'cube', ans: 0 }, { k: 'octa', ans: 0 }, { k: 'dodeca', ans: 0 }, { k: 'icosa', ans: 0 },
  { k: 'cuboid', ans: 1 }, { k: 'pentEq', ans: 1 }, { k: 'hexEq', ans: 1 }, { k: 'triEq', ans: 1 }, { k: 'pentPrism', ans: 1 },
  { k: 'bi3', ans: 2 }, { k: 'bi5', ans: 2 }
];
var APPLY_OPTS = [
  '정다면체예요 ○',
  '아니에요 · 면이 모두 합동인 정다각형이 아니에요',
  '아니에요 · 꼭짓점마다 모인 면의 수가 달라요'
];
function sceneApply2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>처음 보는 입체 판정하기 — 정다면체일까요?</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag'), stamp = S.add('stamp');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { list: ['cuboid', 'pentEq', 'bi3', 'octa', 'dodeca', 'bi5'], idx: 0, hl: 'none', pick: -1, rev: false };
  VertexPicker(S, function () { return solidOf(st.list[st.idx]); }, 0.42);
  function itemOf(k) { return APPLY_POOL.filter(function (x) { return x.k === k; })[0]; }

  var topRow = el('div', 'row');
  var qTabs = el('div', 'row'); topRow.appendChild(qTabs);
  var bShuf = el('button', 'pick mini', '🔀 순서 섞기'); topRow.appendChild(bShuf);
  panel.appendChild(topRow);
  panel.appendChild(el('p', 'lead', '색칠 없이 먼저 판단해 본 뒤, <b>근거 색칠 버튼</b>이나 <b>꼭짓점 더블클릭</b>으로 확인하고 정답을 열어 보세요.'));

  var hlRow = el('div', 'row', '<span class="lab">근거 보기</span>');
  var bNone = el('button', 'pick mini', '원래대로'), bFace = el('button', 'pick mini', '면 색칠'), bVert = el('button', 'pick mini', '꼭짓점 색칠');
  hlRow.appendChild(bNone); hlRow.appendChild(bFace); hlRow.appendChild(bVert); panel.appendChild(hlRow);

  var opts = el('div', 'opt-list'); panel.appendChild(opts);
  var aRow = el('div', 'row'), bRev = el('button', 'primary', '정답 공개'), bNext = el('button', '', '다음 입체 →');
  aRow.appendChild(bRev); aRow.appendChild(bNext); panel.appendChild(aRow);
  var why = el('p', 'callout'); why.hidden = true; panel.appendChild(why);

  function load(i) { st.idx = i; st.hl = 'none'; st.pick = -1; st.rev = false; S.reset(0.38); upd(); }
  function upd() {
    var cur = itemOf(st.list[st.idx]), D = SOLID_DEF[cur.k];
    qTabs.innerHTML = st.list.map(function (_, i) { return '<button type="button" class="pick mini' + (i === st.idx ? ' sel' : '') + '" data-qi="' + i + '">' + (i + 1) + '번</button>'; }).join('');
    bNone.classList.toggle('sel', st.hl === 'none');
    bFace.classList.toggle('sel', st.hl === 'face');
    bVert.classList.toggle('sel', st.hl === 'vert');
    tag.textContent = st.rev ? D.name : (st.idx + 1) + '번 입체';
    if (st.rev) {
      stamp.className = 'stamp ' + (cur.ans === 0 ? 'yes' : 'no');
      stamp.textContent = cur.ans === 0 ? '정다면체 ○' : '정다면체가 아니에요 ✕';
    } else {
      stamp.className = 'stamp'; stamp.textContent = '';
    }
    opts.innerHTML = APPLY_OPTS.map(function (t, i) {
      var cls = '';
      if (st.rev) cls = i === cur.ans ? 'ok' : (i === st.pick ? 'no' : '');
      else if (i === st.pick) cls = 'sel';
      return '<button type="button" class="' + cls + '" data-oi="' + i + '">' + (i + 1) + '. ' + t + '</button>';
    }).join('');
    bRev.textContent = st.rev ? '정답 가리기' : '정답 공개';
    why.hidden = !st.rev;
    if (st.rev) {
      why.innerHTML = cur.ans === 0
        ? '<b>' + D.name + '</b>예요. 모든 면이 합동인 ' + D.face + '이고, 모든 꼭짓점에 면이 ' + D.q + '개씩 모여요.'
        : '<b>' + D.name + '</b>예요. ' + (D.whyF || D.whyV);
    }
  }
  qTabs.addEventListener('click', function (e) { var b = e.target.closest('button[data-qi]'); if (b) load(Number(b.dataset.qi)); });
  opts.addEventListener('click', function (e) { var b = e.target.closest('button[data-oi]'); if (!b || st.rev) return; st.pick = Number(b.dataset.oi); upd(); });
  bNone.onclick = function () { st.hl = 'none'; upd(); };
  bFace.onclick = function () { st.hl = st.hl === 'face' ? 'none' : 'face'; upd(); };
  bVert.onclick = function () { st.hl = st.hl === 'vert' ? 'none' : 'vert'; upd(); };
  bRev.onclick = function () { st.rev = !st.rev; if (st.rev) anim(stamp, 'pop'); upd(); };
  bNext.onclick = function () { load((st.idx + 1) % st.list.length); };
  bShuf.onclick = function () {
    var regs = REG5.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 2);
    var nf = ['cuboid', 'hexEq', 'triEq', 'pentPrism'].sort(function () { return Math.random() - 0.5; }).slice(0, 2);
    var nv = ['bi3', 'bi5'].sort(function () { return Math.random() - 0.5; });
    st.list = regs.concat(nf, nv).sort(function () { return Math.random() - 0.5; });
    load(0);
  };
  load(0);
  return {
    frame: function (dt, col) {
      if (S.tick(dt)) {
        var M = solidOf(st.list[st.idx]);
        drawSolidStyled(S.cv, M, S.mat, 0.42, { faceMode: st.hl === 'face', vertMode: st.hl === 'vert' }, col);
      }
    },
    primary: function () { if (!st.rev) bRev.onclick(); else bNext.onclick(); }
  };
}

// ---- 한 꼭짓점에 모인 면 + 3×3 이름 찾기 표 ----
function sceneVertex(main) {
  main.appendChild(el('div', 'scene-head', '<h2>한 꼭짓점에 모인 면 — 지오픽스로 만들어 보며</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'tetra', rev: {}, viewMode: 'list' };
  var VP = VertexPicker(S, function () { return solidOf(st.k); }, 0.42);
  VP.onPick = function () { upd(); };
  var krow = el('div', 'row'), kBtns = {};
  REG5.forEach(function (k) { var b = el('button', 'pick mini', SOLID_DEF[k].name); b.onclick = function () { st.k = k; VP.reset(); S.reset(0.42); upd(); }; krow.appendChild(b); kBtns[k] = b; });
  panel.appendChild(krow);
  panel.appendChild(el('p', 'lead', '꼭짓점을 <b>한 번 누르면</b> 모인 면이 켜지고, <b>더블클릭</b>하면 그 꼭짓점이 정면을 향해 대칭성이 보여요.'));
  var mrow = el('div', 'row');
  var bList = el('button', 'pick mini', '다섯 정다면체 표'), bMat = el('button', 'pick mini', '이름 찾기 표 (3×3)'), bAlign = el('button', 'pick mini', '🎯 이 꼭짓점 정면 보기');
  bList.onclick = function () { st.viewMode = 'list'; upd(); };
  bMat.onclick = function () { st.viewMode = 'mat'; upd(); };
  bAlign.onclick = function () { var vi = VP.ensure(); S.alignTo(solidOf(st.k), vi); };
  mrow.appendChild(bList); mrow.appendChild(bMat); mrow.appendChild(bAlign); panel.appendChild(mrow);
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var row = el('div', 'row'), bAll = el('button', '', '모두 열기 / 가리기'); row.appendChild(bAll); panel.appendChild(row);

  var MATRIX = [
    { face: '정삼각형', cells: { 3: 'tetra', 4: 'octa', 5: 'icosa' } },
    { face: '정사각형', cells: { 3: 'cube' } },
    { face: '정오각형', cells: { 3: 'dodeca' } }
  ];

  function upd() {
    Object.keys(kBtns).forEach(function (x) { kBtns[x].classList.toggle('sel', x === st.k); });
    bList.classList.toggle('sel', st.viewMode === 'list');
    bMat.classList.toggle('sel', st.viewMode === 'mat');
    var M = solidOf(st.k), vi = VP.ensure();
    tag.innerHTML = SOLID_DEF[st.k].name + ' <small class="vcount">이 꼭짓점: 면 ' + M.VF[vi].length + '개</small>';
    if (st.viewMode === 'list') {
      var h = '<table class="ctab big"><tr><th></th><th>면의 모양</th><th>한 꼭짓점에<br>모인 면의 개수</th></tr>';
      REG5.forEach(function (k) {
        var D = SOLID_DEF[k];
        h += '<tr data-row="' + k + '"' + (k === st.k ? ' class="cur"' : '') + '><th class="rowpick">' + D.name + '</th>' + [['f', D.face], ['q', D.q]].map(function (x) { var key = k + x[0], on = st.rev[key]; return '<td data-k="' + key + '" class="' + (on ? 'rev' : 'q') + '">' + (on ? x[1] : '?') + '</td>'; }).join('') + '</tr>';
      });
      tbl.innerHTML = h + '</table>';
    } else {
      var hm = '<table class="ctab big"><tr><th>면의 모양</th><th>3개</th><th>4개</th><th>5개</th></tr>';
      MATRIX.forEach(function (r) {
        hm += '<tr><th>' + r.face + '</th>' + [3, 4, 5].map(function (q) {
          var k = r.cells[q];
          if (!k) return '<td class="mcell empty">—</td>';
          var mk = 'm_' + k, on = st.rev[mk];
          return '<td data-k="' + mk + '" data-solid="' + k + '" class="mcell ' + (on ? 'rev' : 'q') + (k === st.k ? ' on' : '') + '">' + (on ? SOLID_DEF[k].name : '?') + '</td>';
        }).join('') + '</tr>';
      });
      tbl.innerHTML = hm + '</table>';
    }
  }
  tbl.addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-row]'), td = e.target.closest('td[data-k]');
    var solid = td && td.dataset.solid ? td.dataset.solid : (tr ? tr.dataset.row : null);
    if (solid && solid !== st.k) { st.k = solid; VP.reset(); S.reset(0.42); }
    if (td) st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1;
    upd();
  });
  bAll.onclick = function () {
    var ks = [];
    if (st.viewMode === 'list') REG5.forEach(function (k) { ks.push(k + 'f', k + 'q'); });
    else REG5.forEach(function (k) { ks.push('m_' + k); });
    var on = ks.every(function (k) { return st.rev[k]; });
    ks.forEach(function (k) { st.rev[k] = on ? 0 : 1; }); upd();
  };
  upd(); S.reset(0.42);
  return {
    frame: function (dt, col) { if (S.tick(dt)) drawVertexFaces(S.cv, solidOf(st.k), S.mat, 0.42, VP.vi, col); },
    primary: function () {
      var k = st.k;
      if (st.viewMode === 'mat') {
        if (!st.rev['m_' + k]) st.rev['m_' + k] = 1;
        else { var i2 = REG5.indexOf(k); if (i2 < 4) { st.k = REG5[i2 + 1]; VP.reset(); S.reset(0.42); } }
      } else {
        if (!st.rev[k + 'f']) st.rev[k + 'f'] = 1;
        else if (!st.rev[k + 'q']) st.rev[k + 'q'] = 1;
        else { var i = REG5.indexOf(k); if (i < 4) { st.k = REG5[i + 1]; VP.reset(); S.reset(0.42); } }
      }
      upd();
    }
  };
}

// ---- 본 수업: 왜 다섯 가지뿐일까? (정다각형을 한 점에 모으기) ----
function fanGapSVG(m, k) {
  var cx = 110, cy = 86, R = 58, alpha = (m - 2) * Math.PI / m, totalDeg = Math.round((m - 2) * 180 / m * k);
  var polys = '';
  for (var i = 0; i < k; i++) {
    var a0 = -Math.PI / 2 + i * alpha;
    var pts = [cx + ',' + cy], px = cx, py = cy, dir = a0, beta = 2 * Math.PI / m, side = m === 3 ? 62 : m === 4 ? 48 : m === 5 ? 38 : 32;
    for (var j = 0; j < m - 1; j++) {
      px += side * Math.cos(dir); py += side * Math.sin(dir);
      pts.push(px.toFixed(1) + ',' + py.toFixed(1));
      dir += beta;
    }
    var fill = totalDeg > 360 ? 'rgba(224,49,49,0.22)' : totalDeg === 360 ? 'rgba(98,112,127,0.22)' : 'rgba(28,126,214,0.22)';
    var strk = totalDeg > 360 ? '#e03131' : totalDeg === 360 ? '#62707f' : '#1c7ed6';
    polys += '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" stroke="' + strk + '" stroke-width="2" stroke-linejoin="round"/>';
  }
  var gap = '';
  if (totalDeg < 360) {
    var aStart = -Math.PI / 2 + k * alpha, aEnd = -Math.PI / 2 + 2 * Math.PI;
    var x1 = cx + R * Math.cos(aStart), y1 = cy + R * Math.sin(aStart), x2 = cx + R * Math.cos(aEnd), y2 = cy + R * Math.sin(aEnd);
    var large = (360 - totalDeg) > 180 ? 1 : 0;
    gap = '<path d="M ' + cx + ' ' + cy + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + R + ' ' + R + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z" fill="rgba(232,89,12,0.16)" stroke="#e03131" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<text x="' + (cx + (R * 0.56) * Math.cos((aStart + aEnd) / 2)).toFixed(1) + '" y="' + (cy + (R * 0.56) * Math.sin((aStart + aEnd) / 2) + 4).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#e03131">틈 ' + (360 - totalDeg) + '°</text>';
  }
  return '<svg viewBox="0 0 220 172" role="img" aria-label="정다각형 펼침과 남는 틈">' + polys + gap + '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#7048e8"/></svg>';
}

function fanMesh(m, k) {
  var alpha = (m - 2) * Math.PI / m, total = alpha * k, V = [], F = [];
  function addPoly(e1, e2, off) {
    var beta = 2 * Math.PI / m, p = [0, 0], idx = [], dir = 0;
    for (var j = 0; j < m; j++) {
      idx.push(V.length); V.push([p[0] * e1[0] + p[1] * e2[0], p[0] * e1[1] + p[1] * e2[1] + off, p[0] * e1[2] + p[1] * e2[2]]);
      p = [p[0] + Math.cos(dir), p[1] + Math.sin(dir)]; dir += beta;
    }
    F.push(idx);
  }
  if (total < 2 * Math.PI - 1e-6) {
    var sinT = Math.sin(alpha / 2) / Math.sin(Math.PI / k), th = Math.asin(Math.min(1, sinT));
    var U = []; for (var i = 0; i < k; i++) { var a = i * 2 * Math.PI / k; U.push([Math.sin(th) * Math.cos(a), -Math.cos(th), Math.sin(th) * Math.sin(a)]); }
    for (var i2 = 0; i2 < k; i2++) { var u = U[i2], w = U[(i2 + 1) % k], c = dot(u, w), e2 = norm([w[0] - c * u[0], w[1] - c * u[1], w[2] - c * u[2]]); addPoly(u, e2, 0); }
  } else {
    for (var i3 = 0; i3 < k; i3++) { var a1 = i3 * alpha; addPoly([Math.cos(a1), 0, Math.sin(a1)], [Math.cos(a1 + Math.PI / 2), 0, Math.sin(a1 + Math.PI / 2)], i3 * 0.004); }
  }
  var map = [], U2 = [];
  V.forEach(function (v) { var f = -1; for (var q = 0; q < U2.length; q++) if (Math.hypot(U2[q][0] - v[0], U2[q][1] - v[1], U2[q][2] - v[2]) < 1e-3) { f = q; break; } if (f < 0) { f = U2.length; U2.push(v); } map.push(f); });
  var Mo = finish({ V: U2, F: F.map(function (f) { return f.map(function (x) { return map[x]; }); }), open: true });
  var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; U2.forEach(function (v) { for (var t = 0; t < 3; t++) { lo[t] = Math.min(lo[t], v[t]); hi[t] = Math.max(hi[t], v[t]); } });
  Mo.c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]; Mo.R = Math.max(1.2, Math.hypot(hi[0] - lo[0], hi[2] - lo[2]) / 2 * 1.05);
  return { M: Mo, sum: Math.round(total * 180 / Math.PI), state: total < 2 * Math.PI - 1e-6 ? 'ok' : Math.abs(total - 2 * Math.PI) < 1e-6 ? 'flat' : 'over' };
}
function sceneFan(main) {
  main.appendChild(el('div', 'scene-head', '<h2>정다면체는 왜 다섯 가지뿐일까? — 정다각형 모으기</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage(two), tag = S.add('tag'), stamp = S.add('stamp');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { m: 3, k: 3, seen: {} }, cache = {};
  function cur() { var key = st.m + '_' + st.k; return cache[key] || (cache[key] = fanMesh(st.m, st.k)); }
  var mrow = el('div', 'row', '<span class="lab">면 모양</span>'), mBtns = {};
  [3, 4, 5, 6].forEach(function (m) { var b = el('button', 'pick mini', '정' + NAMES[m] + '형'); b.onclick = function () { st.m = m; st.k = 3; upd(); }; mrow.appendChild(b); mBtns[m] = b; });
  var krow = el('div', 'row', '<span class="lab">모으는 개수</span>'), kBtns = {};
  [3, 4, 5, 6].forEach(function (k) { var b = el('button', 'pick mini', k + '개'); b.onclick = function () { st.k = k; upd(); }; krow.appendChild(b); kBtns[k] = b; });
  panel.appendChild(el('p', 'lead', '평면에 펼쳤을 때 <b>남는 틈</b>이 있어야 접어 올려 뾰족한 꼭짓점을 만들 수 있어요.'));
  var prowF = el('div', 'row', '<span class="lab">즉석 반례</span>');
  var bF360 = el('button', 'pick mini', '⚡ 360° 평면 (6×3)');
  var bF432 = el('button', 'pick mini', '⚡ 432° 겹침 (5×4)');
  var bFSide = el('button', 'pick mini', '🎯 측면 뷰');
  bF360.onclick = function () { st.m = 6; st.k = 3; S.spin = false; S.mat = matRotX(0.18); upd(); };
  bF432.onclick = function () { st.m = 5; st.k = 4; S.spin = false; S.mat = matRotX(0.24); upd(); };
  bFSide.onclick = function () { S.spin = false; S.mat = matRotX(0.12); };
  prowF.appendChild(bF360); prowF.appendChild(bF432); prowF.appendChild(bFSide);
  panel.appendChild(mrow); panel.appendChild(krow); panel.appendChild(prowF);
  var gapBox = el('div', 'fan-svg'); panel.appendChild(gapBox);
  var info = el('p', 'hint1'); panel.appendChild(info);
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var note = el('p', 'callout'); note.hidden = true; panel.appendChild(note);
  var NAMEOF = { '3_3': '정사면체', '3_4': '정팔면체', '3_5': '정이십면체', '4_3': '정육면체', '5_3': '정십이면체' };
  function upd() {
    var F = cur(), ang = (st.m - 2) * 180 / st.m;
    st.seen[st.m + '_' + st.k] = F.state;
    Object.keys(mBtns).forEach(function (m) { mBtns[m].classList.toggle('sel', Number(m) === st.m); });
    Object.keys(kBtns).forEach(function (k) { kBtns[k].classList.toggle('sel', Number(k) === st.k); });
    tag.textContent = '정' + NAMES[st.m] + '형 ' + st.k + '개';
    stamp.className = 'stamp ' + (F.state === 'ok' ? 'yes' : 'no');
    stamp.textContent = F.state === 'ok' ? '꼭짓점이 생겨요 ○' : F.state === 'flat' ? '평평해져요 ✕' : '겹쳐요 ✕';
    gapBox.innerHTML = fanGapSVG(st.m, st.k);
    info.innerHTML = '한 각 ' + ang + '° × ' + st.k + '개 = <b>' + F.sum + '°</b> ' + (F.state === 'ok' ? '&lt; 360°' : F.state === 'flat' ? '= 360°' : '&gt; 360°') + (F.state === 'ok' && NAMEOF[st.m + '_' + st.k] ? ' → <b>' + NAMEOF[st.m + '_' + st.k] + '</b>의 꼭짓점' : '');
    var h = '<table class="ctab"><tr><th></th>' + [3, 4, 5, 6].map(function (k) { return '<th>' + k + '개</th>'; }).join('') + '</tr>';
    [3, 4, 5, 6].forEach(function (m) { h += '<tr><th>정' + NAMES[m] + '형</th>' + [3, 4, 5, 6].map(function (k) { var s = st.seen[m + '_' + k]; return '<td class="' + (s ? (s === 'ok' ? 'okc' : 'noc') : 'nb') + '">' + (s ? (s === 'ok' ? '○' : '✕') : '·') + '</td>'; }).join('') + '</tr>'; });
    tbl.innerHTML = h + '</table>';
    var oks = Object.keys(st.seen).filter(function (k) { return st.seen[k] === 'ok'; }).length;
    note.hidden = oks < 5;
    note.innerHTML = '꼭짓점이 생기려면 한 점에 모인 각의 합이 <b>360°보다 작아야</b> 해요. 그런 경우는 ○ 다섯 칸뿐 → 정다면체는 <b>다섯 가지뿐</b>!';
  }
  upd(); S.reset(0.22);
  return {
    frame: function (dt, col) { if (S.tick(dt)) render(S.cv, cur().M, S.mat, 0, 0.42, 3, col); },
    primary: function () { if (st.k < 6) st.k++; else if (st.m < 6) { st.m++; st.k = 3; } upd(); }
  };
}

// ---- 정다면체 표 (교과서 표) ----
function sceneTable2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>다섯 가지 정다면체 정리하기</h2>'));
  var two = el('div', 'two t7'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'tetra', rev: {} };
  VertexPicker(S, function () { return solidOf(st.k); }, 0.42);
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var row = el('div', 'row'), bAll = el('button', '', '모두 열기 / 가리기'); row.appendChild(bAll); panel.appendChild(row);
  panel.appendChild(el('p', 'note', '도형 이름을 누르면 왼쪽에 나와요. 개수 칸을 열면 층으로 센 식도 함께 보여요.'));
  var COLS = [['face', '면의 모양'], ['q', '한 꼭짓점에\n모인 면'], ['f', '면'], ['e', '모서리'], ['v', '꼭짓점']];
  function val(k, c) {
    var D = SOLID_DEF[k]; if (c === 'face') return D.face; if (c === 'q') return D.q;
    var LV = levelsOf(solidOf(k)), parts = LV.steps.map(function (s) { return s[c]; }).filter(function (x) { return x > 0; });
    return '<b>' + parts.reduce(function (a, b) { return a + b; }, 0) + '</b><small class="brk">' + parts.join('+') + '</small>';
  }
  function upd() {
    tag.textContent = SOLID_DEF[st.k].name;
    var h = '<table class="ctab analyze"><tr><th></th>' + COLS.map(function (c) { return '<th class="' + ({ f: 'c-face', e: 'c-edge', v: 'c-vertex' }[c[0]] || '') + '">' + c[1].replace('\n', '<br>') + '</th>'; }).join('') + '</tr>';
    REG5.forEach(function (k) {
      h += '<tr data-row="' + k + '"' + (k === st.k ? ' class="cur"' : '') + '><th class="rowpick">' + SOLID_DEF[k].name + '</th>' + COLS.map(function (c) { var key = k + c[0], on = st.rev[key]; return '<td data-k="' + key + '" class="' + (on ? 'rev' : 'q') + '">' + (on ? val(k, c[0]) : '?') + '</td>'; }).join('') + '</tr>';
    });
    tbl.innerHTML = h + '</table>';
  }
  tbl.addEventListener('click', function (e) { var tr = e.target.closest('tr[data-row]'), td = e.target.closest('td[data-k]'); if (tr) { st.k = tr.dataset.row; S.reset(0.42); } if (td) st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1; upd(); });
  bAll.onclick = function () { var ks = []; REG5.forEach(function (k) { COLS.forEach(function (c) { ks.push(k + c[0]); }); }); var on = ks.every(function (k) { return st.rev[k]; }); ks.forEach(function (k) { st.rev[k] = on ? 0 : 1; }); upd(); };
  upd(); S.reset(0.42);
  return {
    frame: function (dt, col) { if (S.tick(dt)) render(S.cv, solidOf(st.k), S.mat, 0, 0.42, 3, col); },
    primary: function () { var ks = []; REG5.forEach(function (k) { COLS.forEach(function (c) { ks.push(k + c[0]); }); }); var k = ks.filter(function (x) { return !st.rev[x]; })[0]; if (k) { st.k = k.replace(/(face|q|f|e|v)$/, ''); st.rev[k] = 1; upd(); } }
  };
}

// ---- 쌍뿔 가족: 점 – n각형 – 점 (꼭짓점 정면 정렬 대비 포함) ----
function sceneBipyr(main) {
  main.appendChild(el('div', 'scene-head', '<h2>쌍뿔 가족 비교하기 — 점 · n각형 · 점</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var KEYS = { 3: 'bi3', 4: 'octa', 5: 'bi5' }, st = { n: 3, where: 'top', rev: {}, autoAlign: true };
  function M() { return solidOf(KEYS[st.n]); }
  VertexPicker(S, M, 0.42);
  function vtx() { var m = M(), ys = m.V.map(function (v) { return v[1]; }), top = ys.indexOf(Math.max.apply(null, ys)); if (st.where === 'top') return top; var rot = rotFn(S.mat), best = -1, bz = -1e9; m.V.forEach(function (v, i) { if (Math.abs(v[1]) < 1e-6) { var z = rot(v[0], v[1], v[2])[2]; if (z > bz) { bz = z; best = i; } } }); return best; }
  var nrow = el('div', 'row', '<span class="lab">가운데</span>'), nBtns = {};
  [3, 4, 5].forEach(function (n) { var b = el('button', 'pick mini', NAMES[n] + '형'); b.onclick = function () { st.n = n; S.reset(0.3); upd(); if (st.autoAlign) S.alignTo(M(), vtx()); }; nrow.appendChild(b); nBtns[n] = b; });
  panel.appendChild(nrow);
  var wrow = el('div', 'row', '<span class="lab">꼭짓점</span>'), wBtns = {};
  [['top', '꼭대기 점'], ['mid', '가운데 점']].forEach(function (x) { var b = el('button', 'pick mini', x[1]); b.onclick = function () { st.where = x[0]; upd(); if (st.autoAlign) S.alignTo(M(), vtx()); }; wrow.appendChild(b); wBtns[x[0]] = b; });
  var bAlign = el('button', 'pick mini', '🎯 정면 자동 정렬');
  bAlign.onclick = function () { st.autoAlign = !st.autoAlign; bAlign.classList.toggle('sel', st.autoAlign); if (st.autoAlign) S.alignTo(M(), vtx()); };
  bAlign.classList.toggle('sel', st.autoAlign);
  wrow.appendChild(bAlign);
  panel.appendChild(wrow);
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var note = el('p', 'callout'); note.hidden = true; panel.appendChild(note);
  function upd() {
    Object.keys(nBtns).forEach(function (n) { nBtns[n].classList.toggle('sel', Number(n) === st.n); });
    Object.keys(wBtns).forEach(function (w) { wBtns[w].classList.toggle('sel', w === st.where); });
    tag.textContent = SOLID_DEF[KEYS[st.n]].name;
    var h = '<table class="ctab big"><tr><th>가운데</th><th>꼭대기 점에<br>모인 면</th><th>가운데 점에<br>모인 면</th><th>정다면체?</th></tr>';
    [3, 4, 5].forEach(function (n) {
      h += '<tr' + (n === st.n ? ' class="cur"' : '') + '><th>' + NAMES[n] + '형</th>' + [['t', n], ['m', 4], ['r', n === 4 ? '○' : '✕']].map(function (x) { var k = n + x[0], on = st.rev[k]; return '<td data-k="' + k + '" class="' + (on ? 'rev' + (x[0] === 'r' ? (n === 4 ? ' okc' : ' noc') : '') : 'q') + '">' + (on ? x[1] : '?') + '</td>'; }).join('') + '</tr>';
    });
    tbl.innerHTML = h + '</table>';
    note.hidden = !(st.rev['3m'] && st.rev['5m']);
    note.innerHTML = '가운데 점에는 언제나 면이 <b>4개</b>(위 2개 + 아래 2개), 꼭대기 점에는 <b><i>n</i>개</b>가 모여요.<br>둘이 같아지는 것은 <i>n</i> = 4일 때뿐 → <b>정팔면체</b>!';
  }
  tbl.addEventListener('click', function (e) { var td = e.target.closest('td[data-k]'); if (!td) return; st.n = Number(td.dataset.k[0]); st.where = td.dataset.k[1] === 'm' ? 'mid' : 'top'; st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1; upd(); if (st.autoAlign) S.alignTo(M(), vtx()); });
  upd(); S.reset(0.3);
  return {
    frame: function (dt, col) { if (S.tick(dt)) drawVertexFaces(S.cv, M(), S.mat, 0.42, vtx(), col); },
    primary: function () { var order = []; [3, 4, 5].forEach(function (n) { order.push(n + 't', n + 'm', n + 'r'); }); var k = order.filter(function (x) { return !st.rev[x]; })[0]; if (k) { st.n = Number(k[0]); st.where = k[1] === 'm' ? 'mid' : 'top'; st.rev[k] = 1; upd(); if (st.autoAlign) S.alignTo(M(), vtx()); } }
  };
}

// ================= 정팔면체 전개도 접기 =================
function octaNetOf() {
  var M = solidOf('octa');
  if (M._OCTNET) return M._OCTNET;
  var nF = M.F.length;
  var par = M.F.map(function () { return -1; }), hEdge = M.F.map(function () { return -1; }), placed = [true];
  for (var z = 1; z < nF; z++) placed[z] = false;
  var flatT = [T_ID];
  function faceCen(i, Ti) {
    var c = [0, 0, 0];
    M.F[i].forEach(function (v) { var q = tApply(Ti, M.V[v]); c[0] += q[0] / 3; c[1] += q[1] / 3; c[2] += q[2] / 3; });
    return c;
  }
  var flatCens = [faceCen(0, T_ID)];
  for (var step = 1; step < nF; step++) {
    var chosen = null;
    for (var fi = 0; fi < nF && !chosen; fi++) {
      if (placed[fi]) continue;
      for (var k = 0; k < M.FE[fi].length && !chosen; k++) {
        var ei = M.FE[fi][k], E = M.E[ei];
        var p = E.f[0] === fi ? E.f[1] : E.f[0];
        if (!placed[p]) continue;
        var a = M.V[E.a], u = norm(vsub(M.V[E.b], a)), n1 = M.N[fi], n2 = M.N[p];
        var th = Math.atan2(dot(u, cross(n1, n2)), dot(n1, n2));
        var Ti = tThen(flatT[p], tAbout(u, th, a));
        var cen = faceCen(fi, Ti);
        var clash = flatCens.some(function (c2) { return Math.hypot(cen[0] - c2[0], cen[1] - c2[1], cen[2] - c2[2]) < 0.25; });
        if (!clash) chosen = { fi: fi, p: p, ei: ei, u: u, a: a, th: th, Ti: Ti, cen: cen };
      }
    }
    placed[chosen.fi] = true; par[chosen.fi] = chosen.p; hEdge[chosen.fi] = chosen.ei;
    flatT[chosen.fi] = chosen.Ti; flatCens.push(chosen.cen);
  }
  var nRoot = M.N[0];
  var ax = cross(nRoot, [0, 1, 0]), al = Math.hypot(ax[0], ax[1], ax[2]);
  var baseM = al < 1e-9 ? (dot(nRoot, [0, 1, 0]) > 0 ? T_ID.m : rodr([1, 0, 0], Math.PI)) : rodr([ax[0] / al, ax[1] / al, ax[2] / al], Math.acos(Math.max(-1, Math.min(1, dot(nRoot, [0, 1, 0])))));
  var hinge = M.F.map(function (f, i) {
    if (par[i] < 0) return null;
    var E = M.E[hEdge[i]], a = M.V[E.a], u = norm(vsub(M.V[E.b], a)), n1 = M.N[i], n2 = M.N[par[i]];
    return { u: u, p: a, th: Math.atan2(dot(u, cross(n1, n2)), dot(n1, n2)) };
  });
  var opp = M.F.map(function (f, i) {
    for (var j = 0; j < nF; j++) if (dot(M.N[i], M.N[j]) < -0.99) return j;
    return -1;
  });
  return (M._OCTNET = { M: M, par: par, hinge: hinge, baseM: baseM, opp: opp });
}

var VERT_LABS = ['A', 'B', 'C', 'D', 'E', 'F'];
var VERT_BADGE_COLS = ['#e8590c', '#1c7ed6', '#7048e8', '#2b8a3e', '#d6336c', '#0b7285'];

function drawOctNet(cv, net, t, mat, selFace, showOpp, showVerts, view, col, showVertA) {
  var M = net.M, ctx = cv.getContext('2d'), W = cv._w, H = cv._h, d = cv._d;
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
  if (typeof G3 !== 'undefined' && G3 && cv._box) G3.hide();
  var memo = {};
  function T(i) {
    if (memo[i]) return memo[i];
    var h = net.hinge[i];
    if (!h) return (memo[i] = T_ID);
    var loc = tAbout(h.u, (1 - t) * h.th, h.p);
    return (memo[i] = tThen(T(net.par[i]), loc));
  }
  var rot = rotFn(mat), faces = [], cenAll = [0, 0, 0], nPts = 0;
  var raw = M.F.map(function (f, i) {
    var Ti = T(i), P3 = f.map(function (v) { var p = mvec(net.baseM, tApply(Ti, M.V[v])); cenAll[0] += p[0]; cenAll[1] += p[1]; cenAll[2] += p[2]; nPts++; return p; });
    return { i: i, f: f, P3: P3, n3: mvec(net.baseM, mvec(Ti.m, M.N[i])) };
  });
  cenAll = [cenAll[0] / nPts, cenAll[1] / nPts, cenAll[2] / nPts];
  var rmax = 1.1;
  raw.forEach(function (R) {
    var P = R.P3.map(function (p) {
      var q = [p[0] - cenAll[0], p[1] - cenAll[1], p[2] - cenAll[2]];
      rmax = Math.max(rmax, Math.hypot(q[0], q[1], q[2]));
      return rot(q[0], q[1], q[2]);
    });
    faces.push({ i: R.i, f: R.f, P: P, n: rot(R.n3[0], R.n3[1], R.n3[2]) });
  });
  view.target = 0.44 / rmax;
  if (!view.frac) view.frac = view.target;
  view.frac += (view.target - view.frac) * 0.16;
  var sc = Math.min(W, H) * view.frac, ox = W / 2, oy = H / 2;
  function scr(r) { return { x: ox + r[0] * sc, y: oy - r[1] * sc, z: r[2] }; }
  faces.forEach(function (F) { F.S = F.P.map(scr); F.z = (F.P[0][2] + F.P[1][2] + F.P[2][2]) / 3; F.front = F.n[2] > 0; });
  faces.sort(function (a, b) { return (a.front - b.front) || (a.z - b.z); });
  var oppI = selFace >= 0 ? net.opp[selFace] : -1;
  view.hit = [];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  faces.forEach(function (F) {
    var lam = Math.abs(F.n[0] * LIGHT[0] + F.n[1] * LIGHT[1] + F.n[2] * LIGHT[2]), k = 0.72 + 0.28 * lam;
    var isSel = !showVertA && F.i === selFace, isOpp = !showVertA && showOpp && F.i === oppI;
    var isAtA = showVertA && F.f.indexOf(0) >= 0;
    var rgb = isAtA ? [232, 89, 12] : isSel ? [232, 89, 12] : isOpp ? [43, 138, 62] : [150, 186, 224];
    ctx.beginPath(); F.S.forEach(function (p, j) { j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath();
    ctx.fillStyle = 'rgb(' + rgb.map(function (c) { return Math.round(c * k); }).join(',') + ')';
    ctx.globalAlpha = (isAtA || isSel || isOpp) ? (F.front ? 0.88 : 0.45) : (F.front ? 0.72 : 0.25);
    ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = (isAtA || isSel) ? col.face : isOpp ? col.ok : col.fg;
    ctx.lineWidth = (isAtA || isSel || isOpp) ? 3.4 : 2.2;
    ctx.setLineDash(F.front || t < 0.92 ? [] : [6, 5]);
    ctx.stroke(); ctx.setLineDash([]);
    var cx = (F.S[0].x + F.S[1].x + F.S[2].x) / 3, cy = (F.S[0].y + F.S[1].y + F.S[2].y) / 3;
    if (F.front || t < 0.85 || isSel || isOpp) {
      ctx.font = '700 20px ' + css('--display'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = col.panel; ctx.strokeText(String(F.i + 1), cx, cy);
      ctx.fillStyle = (isSel || isOpp) ? '#fff' : col.fg;
      if (isSel || isOpp) { ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fillStyle = isSel ? col.face : col.ok; ctx.fill(); ctx.fillStyle = '#fff'; }
      ctx.fillText(String(F.i + 1), cx, cy + 1);
    }
    view.hit.push({ i: F.i, S: F.S, z: F.z });
  });
  if (showVerts) {
    var drawn = [];
    faces.forEach(function (F) {
      F.f.forEach(function (vi, j) {
        var q = F.S[j];
        var dup = drawn.some(function (p) { return Math.hypot(p.x - q.x, p.y - q.y) < 16 && p.vi === vi; });
        if (dup) return;
        drawn.push({ x: q.x, y: q.y, vi: vi });
        ctx.beginPath(); ctx.arc(q.x, q.y, 11, 0, Math.PI * 2);
        ctx.fillStyle = VERT_BADGE_COLS[vi % VERT_BADGE_COLS.length]; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = col.panel; ctx.stroke();
        ctx.font = '700 13px ' + css('--display'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff'; ctx.fillText(VERT_LABS[vi], q.x, q.y + 1);
      });
    });
  }
}

function sceneOctNet(main) {
  main.appendChild(el('div', 'scene-head', '<h2>정팔면체 전개도 접기 — 마주 보는 면과 겹치는 꼭짓점</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage(two), tag = S.add('tag');
  S.cv._box = null;
  var panel = el('div', 'panel'); two.appendChild(panel);
  var net = octaNetOf(), view = { hit: [] };
  var st = { t: 0, goal: 0, play: 0, selFace: 0, showOpp: false, showVerts: false, showVertA: false };
  panel.appendChild(el('p', 'lead', '정팔면체 전개도를 슬라이더로 접어 보세요. <b>면 번호를 누르면</b> 그 면이 선택돼요.'));
  var frow = el('div', 'row');
  var bFold = el('button', 'primary', '▶ 접기'), rng = el('input'); rng.type = 'range'; rng.min = 0; rng.max = 1000; rng.value = 0;
  frow.appendChild(bFold); frow.appendChild(rng); panel.appendChild(frow);

  var pickRow = el('div', 'row', '<span class="lab">선택 면</span>'), fBtns = [];
  for (var fi = 0; fi < 8; fi++) (function (i) {
    var b = el('button', 'pick mini', (i + 1) + '번');
    b.onclick = function () { st.selFace = i; upd(); };
    pickRow.appendChild(b); fBtns.push(b);
  })(fi);
  panel.appendChild(pickRow);

  var trow = el('div', 'row');
  var bOpp = el('button', '', '마주 보는 면 공개'), bVert = el('button', '', '겹치는 꼭짓점 (A~F)'), bVertA = el('button', 'pick mini', '🎯 점 A에 모이는 면');
  trow.appendChild(bOpp); trow.appendChild(bVert); trow.appendChild(bVertA); panel.appendChild(trow);
  var info = el('p', 'callout'); panel.appendChild(info);
  panel.appendChild(el('p', 'note', '먼저 펼친 상태에서 "면 ' + (st.selFace + 1) + '과 평행하게 마주 보는 면은 몇 번일까?" 예상한 뒤 접어 확인해요.'));

  S.onTap = function (x, y) {
    for (var k = view.hit.length - 1; k >= 0; k--) {
      var h = view.hit[k], s = h.S;
      var a = (s[1].x - s[0].x) * (y - s[0].y) - (s[1].y - s[0].y) * (x - s[0].x);
      var b = (s[2].x - s[1].x) * (y - s[1].y) - (s[2].y - s[1].y) * (x - s[1].x);
      var c = (s[0].x - s[2].x) * (y - s[2].y) - (s[0].y - s[2].y) * (x - s[2].x);
      if ((a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0)) { st.selFace = h.i; upd(); return; }
    }
  };

  function upd() {
    fBtns.forEach(function (b, i) { b.classList.toggle('sel', i === st.selFace); });
    bOpp.classList.toggle('sel', st.showOpp);
    bVert.classList.toggle('sel', st.showVerts);
    bVertA.classList.toggle('sel', st.showVertA);
    bFold.textContent = st.t > 0.5 ? '◀ 펼치기' : '▶ 접기';
    tag.textContent = st.t > 0.95 ? '정팔면체 완성' : '정팔면체 전개도 (' + Math.round(st.t * 100) + '%)';
    var oppNum = net.opp[st.selFace] + 1;
    var facesA = net.M.F.map(function (f, i) { return f.indexOf(0) >= 0 ? (i + 1) + '번' : ''; }).filter(Boolean);
    info.innerHTML = st.showVertA
      ? '꼭짓점 <b class="c-face">A</b>에 모이는 4개 면: <b>' + facesA.join(', ') + '</b> — 펼친 상태에서 먼저 예측하고 접어 확인해 보세요!'
      : st.showOpp
      ? '면 <b class="c-face">' + (st.selFace + 1) + '번</b>과 평행하게 마주 보는 면은 <b style="color:var(--ok)">' + oppNum + '번</b>이에요!'
      : '선택한 면: <b class="c-face">' + (st.selFace + 1) + '번</b> · 마주 보는 면이 몇 번일지 예상한 뒤 [마주 보는 면 공개]를 눌러 보세요.';
  }
  bFold.onclick = function () { st.goal = st.t > 0.5 ? 0 : 1; st.from = st.t; st.play = performance.now(); S.spin = false; };
  rng.oninput = function () { st.play = 0; st.t = rng.value / 1000; upd(); };
  bOpp.onclick = function () { st.showOpp = !st.showOpp; upd(); };
  bVert.onclick = function () { st.showVerts = !st.showVerts; upd(); };
  bVertA.onclick = function () { st.showVertA = !st.showVertA; if (st.showVertA) st.showVerts = true; upd(); };
  S.reset(1.15); S.spin = false; upd();
  return {
    frame: function (dt, col) {
      if (st.play) {
        var x = Math.min(1, (performance.now() - st.play) / 1800);
        var e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
        st.t = st.from + (st.goal - st.from) * e;
        rng.value = Math.round(st.t * 1000);
        if (x >= 1) { st.play = 0; st.t = st.goal; upd(); }
        else tag.textContent = '정팔면체 전개도 (' + Math.round(st.t * 100) + '%)';
      }
      if (S.tick(dt)) drawOctNet(S.cv, net, st.t, S.mat, st.selFace, st.showOpp, st.showVerts, view, col, st.showVertA);
    },
    primary: function () { bFold.onclick(); }
  };
}

// ---- 도전 1: 면 × 변 ÷ 2 로 검산하기 ----
function sceneCheck(main) {
  main.appendChild(el('div', 'scene-head', '<h2>도전: 다른 방법으로 세어 보기 — 면 × 변 ÷ 2</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'tetra', rev: {} }, SIDE = { '정삼각형': 3, '정사각형': 4, '정오각형': 5 };
  var VP = VertexPicker(S, function () { return solidOf(st.k); }, 0.42); VP.onPick = function () { upd(); };
  panel.appendChild(el('p', 'lead', '면마다 변을 세면 모서리를 몇 번씩 센 걸까요? 꼭짓점은요? 층으로 센 답과 같은지 확인해요.'));
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var row = el('div', 'row'), bAll = el('button', '', '모두 열기 / 가리기'); row.appendChild(bAll); panel.appendChild(row);
  function upd() {
    tag.textContent = SOLID_DEF[st.k].name;
    var h = '<table class="ctab analyze"><tr><th></th><th class="c-edge">모서리 = 면 × 변 ÷ 2</th><th class="c-vertex">꼭짓점 = 면 × 변 ÷ (모인 면)</th></tr>';
    REG5.forEach(function (k) {
      var D = SOLID_DEF[k], M = solidOf(k), F = M.F.length, s = SIDE[D.face];
      h += '<tr data-row="' + k + '"' + (k === st.k ? ' class="cur"' : '') + '><th class="rowpick">' + D.name + '</th>' +
        [['e', F + ' × ' + s + ' ÷ 2 = <b>' + (F * s / 2) + '</b>'], ['v', F + ' × ' + s + ' ÷ ' + D.q + ' = <b>' + (F * s / D.q) + '</b>']].map(function (x) { var key = k + x[0], on = st.rev[key]; return '<td data-k="' + key + '" class="' + (on ? 'rev' : 'q') + '">' + (on ? x[1] : '?') + '</td>'; }).join('') + '</tr>';
    });
    tbl.innerHTML = h + '</table>';
  }
  tbl.addEventListener('click', function (e) { var tr = e.target.closest('tr[data-row]'), td = e.target.closest('td[data-k]'); if (tr && tr.dataset.row !== st.k) { st.k = tr.dataset.row; VP.reset(); S.reset(0.42); } if (td) st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1; upd(); });
  bAll.onclick = function () { var ks = []; REG5.forEach(function (k) { ks.push(k + 'e', k + 'v'); }); var on = ks.every(function (k) { return st.rev[k]; }); ks.forEach(function (k) { st.rev[k] = on ? 0 : 1; }); upd(); };
  upd(); S.reset(0.42);
  return { frame: function (dt, col) { if (S.tick(dt)) drawVertexFaces(S.cv, solidOf(st.k), S.mat, 0.42, VP.vi, col); } };
}

// ---- 도전 2 (신규): 정다면체의 쌍대 관계 (면 중심을 이으면 또 다른 정다면체!) ----
function drawDualOverlay(cv, M, DM, mat, frac, step, outerAlpha, col) {
  var ctx = cv.getContext('2d'), W = cv._w, H = cv._h, d = cv._d;
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
  if (typeof G3 !== 'undefined' && G3 && cv._box) G3.hide();
  var rot = rotFn(mat), sc = Math.min(W, H) * frac / M.R, ox = W / 2, oy = H / 2;
  function pr(v) { var r = rot(v[0] - M.c[0], v[1] - M.c[1], v[2] - M.c[2]); return { x: ox + r[0] * sc, y: oy - r[1] * sc, z: r[2] }; }
  var P = M.V.map(pr), PD = DM.V.map(pr);
  var N1 = M.N.map(function (n) { return rot(n[0], n[1], n[2]); });
  var N2 = DM.N.map(function (n) { return rot(n[0], n[1], n[2]); });

  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 1) 안쪽 쌍대 정다면체 (step === 2)
  if (step >= 2) {
    var dOrd = DM.F.map(function (f, i) {
      var z = 0; f.forEach(function (k) { z += PD[k].z; });
      return [N2[i][2] > 0 ? 1 : 0, z / f.length, i];
    }).sort(function (a, b) { return (a[0] - b[0]) || (a[1] - b[1]); });
    dOrd.forEach(function (o) {
      var i = o[2], f = DM.F[i], fr = N2[i][2] > 0, sg = fr ? 1 : -1;
      var lam = Math.max(0, sg * (N2[i][0] * LIGHT[0] + N2[i][1] * LIGHT[1] + N2[i][2] * LIGHT[2]));
      ctx.beginPath(); f.forEach(function (v, j) { j ? ctx.lineTo(PD[v].x, PD[v].y) : ctx.moveTo(PD[v].x, PD[v].y); }); ctx.closePath();
      ctx.fillStyle = col.face; ctx.globalAlpha = (fr ? 0.72 : 0.25) * (0.7 + 0.3 * lam); ctx.fill(); ctx.globalAlpha = 1;
    });
    DM.E.forEach(function (e) {
      var vis = e.f.some(function (g) { return N2[g][2] > 0; });
      ctx.beginPath(); ctx.moveTo(PD[e.a].x, PD[e.a].y); ctx.lineTo(PD[e.b].x, PD[e.b].y);
      ctx.strokeStyle = col.face; ctx.lineWidth = vis ? 3 : 1.8; ctx.setLineDash(vis ? [] : [5, 5]); ctx.globalAlpha = vis ? 1 : 0.45; ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    });
  }
  // 2) 각 면의 중심 점 (step >= 1)
  if (step >= 1) {
    PD.forEach(function (q) {
      ctx.beginPath(); ctx.arc(q.x, q.y, q.z > -0.1 ? 7 : 5, 0, Math.PI * 2);
      ctx.fillStyle = col.face; ctx.globalAlpha = q.z > -0.1 ? 1 : 0.5; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = col.panel; ctx.stroke(); ctx.globalAlpha = 1;
    });
  }
  // 3) 바깥 정다면체 (반투명 유리 + 모서리)
  var oOrd = M.F.map(function (f, i) {
    var z = 0; f.forEach(function (k) { z += P[k].z; });
    return [z / f.length, i];
  }).sort(function (a, b) { return a[0] - b[0]; });
  oOrd.forEach(function (o) {
    var i = o[1], f = M.F[i], fr = N1[i][2] > 0;
    if (!fr && outerAlpha > 0.35) return;
    ctx.beginPath(); f.forEach(function (v, j) { j ? ctx.lineTo(P[v].x, P[v].y) : ctx.moveTo(P[v].x, P[v].y); }); ctx.closePath();
    ctx.fillStyle = 'rgb(' + col.base.join(',') + ')'; ctx.globalAlpha = outerAlpha * (fr ? 1 : 0.4); ctx.fill(); ctx.globalAlpha = 1;
  });
  M.E.forEach(function (e) {
    var vis = e.f.some(function (g) { return N1[g][2] > 0; });
    ctx.beginPath(); ctx.moveTo(P[e.a].x, P[e.a].y); ctx.lineTo(P[e.b].x, P[e.b].y);
    ctx.strokeStyle = col.fg; ctx.lineWidth = vis ? 2.4 : 1.5; ctx.setLineDash(vis ? [] : [6, 5]); ctx.globalAlpha = vis ? 0.85 : 0.32; ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  });
}

function sceneDual2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>도전: 정다면체의 쌍대 관계 — 면의 중심을 이으면?</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag');
  S.cv._box = null;
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'cube', step: 2, alpha: 0.18 };
  VertexPicker(S, function () { return solidOf(st.k); }, 0.42);
  panel.appendChild(el('p', 'lead', '정다면체의 <b>각 면의 한가운데 점</b>을 찍고 이웃한 점끼리 이으면 안에 또 다른 정다면체가 생겨요!'));
  var krow = el('div', 'row'), kBtns = {};
  REG5.forEach(function (k) { var b = el('button', 'pick mini', SOLID_DEF[k].name); b.onclick = function () { st.k = k; st.step = 0; S.reset(0.38); upd(); }; krow.appendChild(b); kBtns[k] = b; });
  panel.appendChild(krow);

  var srow = el('div', 'row'), bStep = el('button', 'primary', ''), sBtns = [];
  ['1. 바깥 도형', '2. 면 중심 점', '3. 쌍대 완성'].forEach(function (t, i) {
    var b = el('button', 'pick mini', t);
    b.onclick = function () { st.step = i; upd(); };
    srow.appendChild(b); sBtns.push(b);
  });
  srow.appendChild(bStep); panel.appendChild(srow);

  var arow = el('div', 'row', '<span class="lab">바깥 투명도</span>'), rng = el('input'); rng.type = 'range'; rng.min = 0; rng.max = 75; rng.value = 18;
  rng.oninput = function () { st.alpha = rng.value / 100; };
  arow.appendChild(rng); panel.appendChild(arow);

  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var note = el('p', 'callout'); panel.appendChild(note);

  bStep.onclick = function () { st.step = (st.step + 1) % 3; upd(); };
  function upd() {
    Object.keys(kBtns).forEach(function (x) { kBtns[x].classList.toggle('sel', x === st.k); });
    sBtns.forEach(function (b, i) { b.classList.toggle('sel', i === st.step); });
    var D1 = SOLID_DEF[st.k], dk = D1.dual, D2 = SOLID_DEF[dk];
    var M1 = solidOf(st.k), M2 = solidOf(dk);
    tag.textContent = st.step < 2 ? D1.name : D1.name + ' ↔ ' + D2.name;
    bStep.textContent = st.step < 2 ? '다음 단계 →' : '처음부터 ↺';
    tbl.innerHTML = '<table class="ctab big"><tr><th></th><th class="c-face">면</th><th class="c-vertex">꼭짓점</th><th class="c-edge">모서리</th></tr>' +
      '<tr><th>바깥 · ' + D1.name + '</th><td class="rev c-face">' + M1.F.length + '</td><td class="rev c-vertex">' + M1.V.length + '</td><td class="rev c-edge">' + M1.E.length + '</td></tr>' +
      '<tr class="cur"><th>안쪽 · ' + (st.step === 2 ? D2.name : '?') + '</th><td class="rev c-face">' + (st.step === 2 ? M2.F.length : '?') + '</td><td class="rev c-vertex">' + (st.step >= 1 ? M2.V.length : '?') + '</td><td class="rev c-edge">' + (st.step === 2 ? M2.E.length : '?') + '</td></tr></table>';
    note.innerHTML = st.k === 'tetra'
      ? '<b>정사면체</b>는 면의 중심을 이으면 <b>자기 자신(정사면체)</b>이 나와요! (면 4 ↔ 꼭짓점 4)'
      : '바깥 도형의 <b>면</b>이 안쪽 도형의 <b>꼭짓점</b>이 되므로, <b>면과 꼭짓점의 개수가 서로 뒤바뀌고 모서리 수는 똑같아요</b>!';
  }
  upd(); S.reset(0.38);
  return {
    frame: function (dt, col) { if (S.tick(dt)) drawDualOverlay(S.cv, solidOf(st.k), dualOf(st.k), S.mat, 0.42, st.step, st.alpha, col); },
    primary: function () { bStep.onclick(); }
  };
}

// ---- 도전 3 (신규): 오일러 다면체 정리 (v − e + f = 2) ----
function sceneEuler2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>도전: 오일러 공식 — 꼭짓점 − 모서리 + 면은 언제나?</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var LIST = ['tetra', 'cube', 'octa', 'dodeca', 'icosa', 'bi3', 'hexEq'];
  var st = { k: 'tetra', rev: {} };
  VertexPicker(S, function () { return solidOf(st.k); }, 0.42);
  panel.appendChild(el('p', 'lead', '정다면체뿐 아니라 모든 볼록다면체에서 <b>꼭짓점(v) − 모서리(e) + 면(f)</b>을 계산해 보세요. 어떤 규칙이 보이나요?'));
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var row = el('div', 'row'), bAll = el('button', '', '모두 열기 / 가리기'); row.appendChild(bAll); panel.appendChild(row);
  var note = el('p', 'callout'); note.hidden = true; panel.appendChild(note);

  function upd() {
    tag.textContent = SOLID_DEF[st.k].name;
    var h = '<table class="ctab analyze"><tr><th>다면체</th><th class="c-vertex">v</th><th class="c-edge">e</th><th class="c-face">f</th><th>v − e + f</th></tr>', allOn = true;
    LIST.forEach(function (k) {
      var M = solidOf(k), v = M.V.length, e = M.E.length, f = M.F.length, on = st.rev[k];
      if (!on) allOn = false;
      h += '<tr data-row="' + k + '"' + (k === st.k ? ' class="cur"' : '') + '><th class="rowpick">' + SOLID_DEF[k].name + '</th>' +
        '<td>' + v + '</td><td>' + e + '</td><td>' + f + '</td>' +
        '<td data-k="' + k + '" class="' + (on ? 'rev okc' : 'q') + '">' + (on ? (v + ' − ' + e + ' + ' + f + ' = <b>' + (v - e + f) + '</b>') : '?') + '</td></tr>';
    });
    tbl.innerHTML = h + '</table>';
    note.hidden = !allOn;
    note.innerHTML = '구멍이 없는 모든 볼록다면체는 언제나 <b>v − e + f = 2</b> (오일러 다면체 정리)!<br>생각해 보기: 면 12개, 모서리 30개인 정다면체의 꼭짓점은 식 하나로 <b>v = 30 − 12 + 2 = 20</b>임을 검산할 수 있어요.';
  }
  tbl.addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-row]'), td = e.target.closest('td[data-k]');
    if (tr && tr.dataset.row !== st.k) { st.k = tr.dataset.row; S.reset(0.42); }
    if (td) st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1;
    upd();
  });
  bAll.onclick = function () { var on = LIST.every(function (k) { return st.rev[k]; }); LIST.forEach(function (k) { st.rev[k] = on ? 0 : 1; }); upd(); };
  upd(); S.reset(0.42);
  return {
    frame: function (dt, col) { if (S.tick(dt)) render(S.cv, solidOf(st.k), S.mat, 0, 0.42, 3, col); },
    primary: function () { var k = LIST.filter(function (x) { return !st.rev[x]; })[0]; if (k) { st.k = k; st.rev[k] = 1; upd(); } }
  };
}

// ---- 도전 4: 원과 등분점으로 겨냥도 그리기 ----
function sceneCircles(main) {
  main.appendChild(el('div', 'scene-head', '<h2>도전: 원과 등분점으로 겨냥도 그리기</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage(two), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'octa', step: 1, animT0: performance.now() };
  var krow = el('div', 'row'), kBtns = {};
  ['cube', 'octa', 'icosa', 'dodeca'].forEach(function (k) { var b = el('button', 'pick mini', SOLID_DEF[k].name); b.onclick = function () { st.k = k; st.step = 1; st.animT0 = performance.now(); upd(); }; krow.appendChild(b); kBtns[k] = b; });
  panel.appendChild(krow);
  var lrow = el('div', 'row'), bStep = el('button', 'primary', ''); bStep.onclick = function () { var LV = levelsOf(solidOf(st.k)); st.step = st.step < LV.max ? st.step + 1 : 1; st.animT0 = performance.now(); upd(); };
  lrow.appendChild(bStep); panel.appendChild(lrow);
  var tips = el('div', 'drawtips'); panel.appendChild(tips);
  panel.appendChild(el('p', 'note', '고정 축을 켜고 <b>밑면 평행</b>을 누르면 교과서 겨냥도처럼 보여요. 연한 원은 층마다 그리는 안내 원이에요.'));
  function upd() {
    Object.keys(kBtns).forEach(function (x) { kBtns[x].classList.toggle('sel', x === st.k); });
    var LV = levelsOf(solidOf(st.k));
    tag.textContent = SOLID_DEF[st.k].name;
    bStep.textContent = st.step < LV.max ? '다음 → (' + LV.steps[st.step].name + ')' : '처음부터 ↺';
    tips.innerHTML = LV.steps.map(function (s) {
      var t = s.between ? (s.zig ? '아래 층 점과 위 층 점을 <b>지그재그</b>로 이어요.' : '아래 층 점과 위 층 점을 이어요.') : (s.v === 1 ? '<b>점 하나</b>를 찍어요 (원의 중심 위나 아래).' : '원을 그리고 <b>' + s.v + '등분점</b>을 찍어요' + (s.e ? ', 이웃한 점끼리 이어요.' : '.'));
      return '<p class="' + (s.s === st.step ? 'on' : s.s < st.step ? 'done' : '') + '"><b>' + s.name + '</b>: ' + t + '</p>';
    }).join('');
  }
  function guides(col) {
    var M = solidOf(st.k), LV = levelsOf(M), P = projector(S.cv, M, S.mat, 0.42), ctx = S.cv.getContext('2d');
    LV.ys.forEach(function (y, i) {
      var s = LV.steps.filter(function (x) { return !x.between; })[i]; if (!s || s.s > st.step || s.v < 3) return;
      var v = M.V.filter(function (p) { return p[1] === y; })[0], r = Math.hypot(v[0], v[2]);
      ctx.beginPath(); for (var t = 0; t <= 64; t++) { var a = t / 64 * Math.PI * 2, q = P([r * Math.cos(a), y, r * Math.sin(a)]); t ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
      ctx.setLineDash([4, 5]); ctx.strokeStyle = col.edge; ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    });
  }
  upd(); S.reset(0.32);
  return {
    frame: function (dt, col) { if (S.tick(dt)) { var M = solidOf(st.k); drawLayersG(S.cv, M, levelsOf(M), st.step, st.animT0, S.mat, 0, 0.42, col, true); guides(col); } },
    primary: function () { bStep.onclick(); }
  };
}

// ================= 장면 순서 =================
var LESSON2_PAGE = '교과서 P. 213 ~ 214';   // ← 교과서 쪽수가 다르면 여기만 고치면 돼요
var SECS = ['도입 · 떠올려봅시다', '2) 주요개념 1', '3) 연습문제 1', '4) 주요개념 2 · 5) 전개도', '도전 (4쪽 심화)'];
var SCENES = [
  { sec: 0, title: '표지 (5개 정다면체)', mount: sceneCover2 },
  { sec: 0, title: '층수 퀴즈', mount: sceneFloorQuiz2, ws: '도입 퀴즈' },
  { sec: 0, title: '학습목표', mount: sceneGoal2, ws: '학습목표' },
  { sec: 0, title: '1) 떠올려봅시다: 정사면체·정육면체', mount: sceneLevels({ title: '1) 떠올려봅시다 — 정사면체와 정육면체', shapes: ['tetra', 'cube'], lead: '정사면체는 <b>삼각뿔</b>, 정육면체는 <b>사각기둥</b>이에요. 면 모양·꼭짓점·모서리를 층마다 세어 표를 채워 보세요.', foot: '그런데 이 두 입체의 이름 앞에는 왜 <b>"정"</b>이 붙었을까요?' }), ws: '1) 떠올려봅시다' },
  { sec: 1, title: '정다각형 떠올리기', mount: scenePolygons, ws: '2) 생각열기' },
  { sec: 1, title: '조건 ① 면 비교 (직육면체 · 정다각형 오각기둥)', mount: sceneCondFace, ws: '2) 주요개념 1 · ③' },
  { sec: 1, title: '조건 ② 꼭짓점 · 정면 대칭 대비 (삼각쌍뿔)', mount: sceneCondVert, ws: '2) 주요개념 1 · ③' },
  { sec: 1, title: '정다면체의 뜻 (5종)', mount: sceneDefine2, ws: '2) 주요개념 1 · ②' },
  { sec: 1, title: '처음 보는 입체 판정하기', mount: sceneApply2, ws: '2) 개념 확인' },
  { sec: 2, title: '이름 찾기 · 한 꼭짓점에 모인 면', mount: sceneVertex, ws: '3) 연습문제 1' },
  { sec: 2, title: '5종 층으로 세기 (탑뷰 포함)', mount: sceneLevels({ title: '3) 연습문제 1 — 5종 정다면체 층으로 세기', shapes: REG5, lf: true, lead: '<b>1층</b>을 놓고 → <b>층 사이 선</b>을 위로 그으면 → 선 끝에 <b>다음 층</b>이 생겨요. 정십이·정이십면체는 탑뷰로 엇갈림(10개)을 확인해요.' }), ws: '3) 연습문제 1' },
  { sec: 2, title: '접어서 쌓기', mount: sceneBuild, ws: '3) 연습문제 1' },
  { sec: 2, title: '정다면체 5종 표 정리하기', mount: sceneTable2, ws: '3) 연습문제 1' },
  { sec: 3, title: '4) 왜 다섯 가지뿐일까? (내각 합 < 360°)', mount: sceneFan, ws: '4) 주요개념 2' },
  { sec: 3, title: '5) 생각익히기: 정팔면체 전개도 접기 (점 A)', mount: sceneOctNet, ws: '5) 생각익히기' },
  { sec: 3, title: '쌍뿔 가족 비교 (정면 대칭)', mount: sceneBipyr, ws: '보충 · 대칭' },
  { sec: 4, title: '도전: 면 × 변 ÷ 2 (축구공·중복 세기)', mount: sceneCheck, ws: '4쪽 도전 ①·③' },
  { sec: 4, title: '도전: 정다면체의 쌍대 관계', mount: sceneDual2, ws: '4쪽 도전 ②' },
  { sec: 4, title: '도전: 오일러 공식 (v − e + f = 2)', mount: sceneEuler2, ws: '4쪽 도전 ③' },
  { sec: 4, title: '도전: 원과 등분점', mount: sceneCircles, ws: '심화 보너스' }
];
startLesson(SECS, SCENES);