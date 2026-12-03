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
  var ck = lf === 'vf' ? '_LVvf' : (lf ? '_LVf' : '_LV');
  if (M[ck]) return M[ck];
  var ys = []; M.V.forEach(function (v) { if (ys.indexOf(v[1]) < 0) ys.push(v[1]); }); ys.sort(function (a, b) { return a - b; });
  var K = ys.length, lvl = M.V.map(function (v) { return ys.indexOf(v[1]) + 1; });
  if (lf === 'vf') {
    // 1단계: 1층 점 → 2층 점 → ... → K층 점 먼저 쌓기
    var vL = lvl.slice();
    var lvCount = []; for (var k0 = 1; k0 <= K; k0++) lvCount[k0] = lvl.filter(function (x) { return x === k0; }).length;
    // 2단계: 그 다음 선(모서리)을 아래층부터 층 내·층 사이 순으로 잇기
    var stepIn = {}, stepBt = {}, curS = K;
    for (var k1 = 1; k1 <= K; k1++) {
      var hasIn = M.E.some(function (e) { return lvl[e.a] === k1 && lvl[e.b] === k1; });
      if (hasIn) stepIn[k1] = ++curS;
      if (k1 < K) {
        var hasBt = M.E.some(function (e) { var a = lvl[e.a], b = lvl[e.b]; return Math.min(a, b) === k1 && Math.max(a, b) === k1 + 1; });
        if (hasBt) stepBt[k1] = ++curS;
      }
    }
    var eL = M.E.map(function (e) {
      var a = lvl[e.a], b = lvl[e.b];
      return a === b ? stepIn[a] : stepBt[Math.min(a, b)];
    });
    var fL = M.F.map(function (f, i) {
      return Math.max.apply(null, M.FE[i].map(function (ei) { return eL[ei]; }));
    });
    var steps = [], col = {};
    for (var kv = 1; kv <= K; kv++) {
      var nVv = vL.filter(function (x) { return x === kv; }).length;
      steps.push({ s: kv, between: false, name: kv + '층 점', shape: '점 ' + nVv + '개', v: nVv, e: 0, f: 0, cls: kv % 2 ? 'l1' : 'l3' });
      col[kv] = kv % 2 ? '28, 126, 214' : '112, 72, 232';
    }
    for (var ke = 1; ke <= K; ke++) {
      if (stepIn[ke]) {
        var sIn = stepIn[ke], nEin = eL.filter(function (x) { return x === sIn; }).length, nFin = fL.filter(function (x) { return x === sIn; }).length;
        steps.push({ s: sIn, between: false, name: ke + '층 선', shape: (NAMES[nEin] ? NAMES[nEin] + '형' : nEin + '개'), v: 0, e: nEin, f: nFin, cls: ke % 2 ? 'l1' : 'l3' });
        col[sIn] = ke % 2 ? '28, 126, 214' : '112, 72, 232';
      }
      if (stepBt[ke]) {
        var sBt = stepBt[ke], nEbt = eL.filter(function (x) { return x === sBt; }).length, nFbt = fL.filter(function (x) { return x === sBt; }).length;
        var zig = lvCount[ke] > 1 && lvCount[ke + 1] > 1 && nEbt > Math.max(lvCount[ke], lvCount[ke + 1]);
        steps.push({ s: sBt, between: true, name: ke + '·' + (ke + 1) + '층 사이 선', shape: '', v: 0, e: nEbt, f: nFbt, cls: 'l2', zig: zig });
        col[sBt] = '232, 89, 12';
      }
    }
    return (M[ck] = { vL: vL, eL: eL, fL: fL, col: col, max: curS, steps: steps, K: K, ys: ys, lvl: lvl });
  }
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

// ================= 장면 2: 도입 층수 퀴즈 (초고층 건물 사진 2종 + 정다면체 5종) =================
var TOWER_QUIZ = [
  {
    id: 'lotte', tab: '건물 ①', name: '롯데월드타워 (한국 1위 · 555m)',
    q: '한국에서 가장 높은 건물 <b>롯데월드타워</b>의 지상 층수는 몇 층일까요?',
    choices: [103, 113, 123, 133], ans: 123,
    desc: '<b>롯데월드타워</b>는 높이 555m, 지상 <b>123층</b> 건물이에요! 층을 나누어 세면 아무리 높아도 체계적으로 셀 수 있어요.',
    img: 'data:image/jpeg;base64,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'
  },
  {
    id: 'albait', tab: '건물 ②', name: '알베이트 타워 (세계 4위 · 601m)',
    q: '세계 4위 초고층 건물 <b>알베이트 타워</b>(메카 로열 클락 타워)의 지상 층수는 몇 층일까요?',
    choices: [110, 120, 130, 140], ans: 120,
    desc: '<b>알베이트 타워</b>는 높이 601m로 롯데월드타워보다 높지만, 꼭대기 시계탑과 첨탑 때문에 지상 <b>120층</b>이에요!',
    img: 'data:image/jpeg;base64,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'
  },
  {
    id: 'pingan', tab: '건물 ③', name: '핑안 파이낸스 센터 (세계 5위 · 599m)',
    q: '세계 5위 초고층 건물 <b>핑안 파이낸스 센터</b>(중국 선전)의 지상 층수는 몇 층일까요?',
    choices: [105, 115, 125, 135], ans: 115,
    desc: '<b>핑안 파이낸스 센터</b>는 높이 599m로 롯데월드타워(555m)보다 높지만, 층고가 높아 지상 <b>115층</b>이에요! 이제 정다면체도 층으로 세어 볼까요?',
    img: 'data:image/jpeg;base64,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'
  }
];

function sceneFloorQuiz2(main) {
  var headEl = el('div', 'scene-head', '<h2>도입 층수 퀴즈 — 이 건물과 정다면체는 몇 층일까요?</h2>');
  main.appendChild(headEl);
  var two = el('div', 'two'); main.appendChild(two);
  var S = attachAlign(Stage(two)), big = S.add('big'), tag = S.add('tag'), stamp = S.add('stamp');
  // 사진 퀴즈용 이미지 오버레이 (건물 ①, ②에서만 표시)
  var photoWrap = el('div', 'photo-stage');
  photoWrap.style.cssText = 'position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#0f172a;border-radius:inherit;overflow:hidden;z-index:2;';
  var photoImg = el('img', '');
  photoImg.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;display:block;';
  photoWrap.appendChild(photoImg);
  S.el.appendChild(photoWrap);

  var panel = el('div', 'panel'); two.appendChild(panel);
  var totalQ = TOWER_QUIZ.length + REG5.length;
  var st = { i: 0, pick: -1, shown: false, animT0: 0 };
  var VP = VertexPicker(S, function () { return st.i >= TOWER_QUIZ.length ? solidOf(REG5[st.i - TOWER_QUIZ.length]) : solidOf(REG5[0]); }, 0.42);
  VP.onPick = function () {};

  var qrow = el('div', 'row'), qBtns = [];
  for (var qi = 0; qi < totalQ; qi++) (function (idx) {
    var lbl = idx < TOWER_QUIZ.length ? TOWER_QUIZ[idx].tab : '입체 ' + (idx - TOWER_QUIZ.length + 1);
    var b = el('button', 'pick mini', lbl);
    b.onclick = function () { load(idx); };
    qrow.appendChild(b); qBtns.push(b);
  })(qi);
  panel.appendChild(qrow);
  var leadEl = el('p', 'lead', ''); panel.appendChild(leadEl);
  var opts = el('div', 'quiz-opts'); panel.appendChild(opts);
  var arow = el('div', 'row'), bRev = el('button', 'primary', '정답 공개'), bNext = el('button', '', '다음 문제 →');
  arow.appendChild(bRev); arow.appendChild(bNext); panel.appendChild(arow);
  var out = el('p', 'callout'); out.hidden = true; panel.appendChild(out);

  var POLY_CHOICES = [2, 3, 4, 5];
  function load(i) { st.i = i; st.pick = -1; st.shown = false; VP.reset(); S.reset(0.32); upd(); }
  function upd() {
    qBtns.forEach(function (b, i) { b.classList.toggle('sel', i === st.i); });
    var isTower = st.i < TOWER_QUIZ.length;
    if (isTower) {
      var T = TOWER_QUIZ[st.i];
      photoWrap.style.display = 'flex';
      photoImg.src = T.img;
      photoImg.alt = T.name;
      tag.textContent = T.name;
      leadEl.innerHTML = T.q;
      big.innerHTML = st.shown ? '<span class="layer-badge l1">정답 · 지상 ' + T.ans + '층</span>' : '';
      stamp.className = st.shown ? 'stamp yes' : 'stamp';
      stamp.textContent = st.shown ? T.ans + '층!' : '';
      opts.innerHTML = T.choices.map(function (n, idx) {
        var cls = 'qopt';
        if (st.shown) cls += (n === T.ans ? ' ok' : (st.pick === n ? ' no' : ''));
        else if (st.pick === n) cls += ' sel';
        return '<button type="button" class="' + cls + '" data-n="' + n + '">' + (idx + 1) + '. ' + n + '층</button>';
      }).join('');
      out.hidden = !st.shown;
      if (st.shown) out.innerHTML = T.desc;
    } else {
      photoWrap.style.display = 'none';
      var k = REG5[st.i - TOWER_QUIZ.length], D = SOLID_DEF[k];
      tag.textContent = D.name;
      leadEl.innerHTML = '방금 본 초고층 건물처럼, <b>' + D.name + '</b>도 같은 높이의 꼭짓점끼리 묶어 몇 층인지 맞혀 보세요.';
      big.innerHTML = st.shown ? '<span class="layer-badge l1">정답 · ' + D.floors + '층</span>' : '';
      stamp.className = st.shown ? 'stamp yes' : 'stamp';
      stamp.textContent = st.shown ? D.floors + '층 건물!' : '';
      opts.innerHTML = POLY_CHOICES.map(function (n, idx) {
        var cls = 'qopt';
        if (st.shown) cls += (n === D.floors ? ' ok' : (st.pick === n ? ' no' : ''));
        else if (st.pick === n) cls += ' sel';
        return '<button type="button" class="' + cls + '" data-n="' + n + '">' + (idx + 1) + '. ' + n + '층</button>';
      }).join('');
      out.hidden = !st.shown;
      if (st.shown) out.innerHTML = '<b>' + D.name + '</b>: ' + D.floorDesc;
    }
    bRev.textContent = st.shown ? '정답 가리기' : '정답 공개';
  }
  opts.addEventListener('click', function (e) { var b = e.target.closest('button[data-n]'); if (!b || st.shown) return; st.pick = Number(b.dataset.n); upd(); });
  bRev.onclick = function () { st.shown = !st.shown; if (st.shown) { st.animT0 = performance.now(); anim(stamp, 'pop'); } upd(); };
  bNext.onclick = function () { load((st.i + 1) % totalQ); };
  load(0);
  return {
    frame: function (dt, col) {
      if (st.i < TOWER_QUIZ.length) {
        if (typeof G3 !== 'undefined' && G3 && S.cv._box) G3.hide();
        return;
      }
      if (!S.tick(dt)) return;
      var M = solidOf(REG5[st.i - TOWER_QUIZ.length]);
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

// ---- 학습지 1쪽 1) 떠올려봅시다 — 정사면체·정육면체 표 (1:1 완성본) ----
function sceneRecallTable2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>1) 떠올려봅시다 — 정사면체와 정육면체 (학습지 1쪽 ①)</h2>'));
  var wrap = el('div', '');
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:12px;flex:1;min-height:0;overflow:hidden;';
  main.appendChild(wrap);

  var top2 = el('div', '');
  top2.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:14px;height:260px;flex:0 0 260px;';
  wrap.appendChild(top2);

  var cards = ['tetra', 'cube'].map(function (k) {
    var box = el('div', '');
    box.style.cssText = 'position:relative;background:var(--panel);border:1.5px solid var(--line);border-radius:12px;overflow:hidden;min-height:150px;';
    var tagEl = el('div', 'tag', SOLID_DEF[k].name);
    var cv = el('canvas', '');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    box.appendChild(cv); box.appendChild(tagEl);
    top2.appendChild(box);
    return { k: k, cv: cv, mat: matMul(matRotX(0.32), matRotY(0.45)) };
  });

  var bot = el('div', 'panel');
  bot.style.cssText = 'flex:1;min-height:0;overflow:auto;padding:12px 16px;';
  wrap.appendChild(bot);

  var ROWS = {
    tetra: ['정삼각형', '4개 (3+1)', '6개 (3+3)', '삼각뿔'],
    cube:  ['정사각형', '8개 (4+4)', '12개 (4+4+4)', '사각기둥']
  };
  var st = { rev: {} };
  var ctrl = el('div', 'row');
  var bAll = el('button', 'primary', '표 완성본 모두 열기 / 가리기');
  ctrl.appendChild(bAll);
  ctrl.appendChild(el('span', 'note', '각 칸을 눌러 열거나 [표 완성본 모두 열기]로 따라 적게 하세요. 이름 앞에 왜 "정"이 붙었을까요?'));
  bot.appendChild(ctrl);
  var tbl = el('div', 'tabwrap'); bot.appendChild(tbl);

  function draw() {
    var h = '<table class="ctab big"><tr><th>입체도형</th><th>면의 모양</th><th class="c-vertex">꼭짓점의 개수</th><th class="c-edge">모서리의 개수</th><th>다른 이름 (1차시)</th></tr>';
    ['tetra', 'cube'].forEach(function (k) {
      h += '<tr><th>' + SOLID_DEF[k].name + '</th>' + ROWS[k].map(function (v, i) {
        var key = k + i, on = st.rev[key];
        return '<td data-k="' + key + '" class="' + (on ? 'rev' : 'q') + '">' + (on ? v : '?') + '</td>';
      }).join('') + '</tr>';
    });
    tbl.innerHTML = h + '</table>';
  }
  tbl.addEventListener('click', function (e) {
    var td = e.target.closest('td[data-k]'); if (!td) return;
    st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1; draw();
  });
  bAll.onclick = function () {
    var ks = []; ['tetra', 'cube'].forEach(function (k) { [0, 1, 2, 3].forEach(function (i) { ks.push(k + i); }); });
    var all = ks.every(function (x) { return st.rev[x]; });
    ks.forEach(function (x) { st.rev[x] = all ? 0 : 1; }); draw();
  };
  draw();
  return {
    frame: function (dt, col) {
      if (typeof G3 !== 'undefined' && G3) G3.hide();
      cards.forEach(function (c) {
        c.mat = matMul(c.mat, matRotY(dt * 0.0005));
        if (fit(c.cv)) render(c.cv, solidOf(c.k), c.mat, 0, 0.4, 2.5, col);
      });
    },
    primary: function () {
      var ks = []; ['tetra', 'cube'].forEach(function (k) { [0, 1, 2, 3].forEach(function (i) { ks.push(k + i); }); });
      var nx = ks.filter(function (x) { return !st.rev[x]; })[0];
      if (nx) { st.rev[nx] = 1; draw(); } else bAll.onclick();
    }
  };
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
  var PARTS = [['a', '합동'], ['d', '정다각형'], ['b', '꼭짓점'], ['c', '면의 개수']];
  var sent = el('div', 'sent big2'); panel.appendChild(sent);
  var row = el('div', 'row'), bReset = el('button', '', '빈칸 다시 가리기'); row.appendChild(bReset); panel.appendChild(row);
  panel.appendChild(el('p', 'callout', '<b>① 합동인 정다각형</b>과 <b>② 꼭짓점마다 모인 면의 수가 같음</b> — 둘 다 ○일 때만 정다면체예요.<br>정다면체는 <b>정사면체 · 정육면체 · 정팔면체 · 정십이면체 · 정이십면체</b>, 이 <b>다섯 가지뿐</b>이에요.'));
  function chip(id) { var on = st.open[id], txt = PARTS.filter(function (p) { return p[0] === id; })[0][1]; return '<button class="chip poly' + (on ? ' on' : '') + '" data-id="' + id + '">' + (on ? txt : '？？？') + '</button>'; }
  function draw() { sent.innerHTML = '각 면이 모두 ' + chip('a') + '인 ' + chip('d') + '이고,<br>각 ' + chip('b') + '에 모인 ' + chip('c') + '가 같은 다면체를 <b class="c-edge">정다면체</b>라고 해요.'; }
  sent.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; st.open[b.dataset.id] = !st.open[b.dataset.id]; draw(); });
  bReset.onclick = function () { st.open = {}; draw(); };
  draw(); tag.textContent = SOLID_DEF[REG5[0]].name; S.reset(0.42);
  return {
    frame: function (dt, col) { st.t += dt; if (st.t > 3000 && S.spin) { st.t = 0; st.k = (st.k + 1) % 5; tag.textContent = SOLID_DEF[REG5[st.k]].name; } if (S.tick(dt)) render(S.cv, solidOf(REG5[st.k]), S.mat, 0, 0.42, 3, col); },
    primary: function () { var nx = PARTS.filter(function (p) { return !st.open[p[0]]; })[0]; if (nx) { st.open[nx[0]] = true; draw(); } }
  };
}

// ---- 학습지 1쪽 2) ③ 반례 3종 이유 정리 표 (직육면체 · 정다각형 오각기둥 · 삼각쌍뿔 1:1) ----
function sceneCounterTable2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>2) ③ 세 다면체가 정다면체가 아닌 이유 (학습지 1쪽 표 완성)</h2>'));
  var wrap = el('div', '');
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:12px;flex:1;min-height:0;overflow:hidden;';
  main.appendChild(wrap);

  var ITEMS = [
    { k: 'cuboid', title: '(1) 직육면체', why: '면이 <b>정다각형이 아니고</b>(직사각형), 모든 면이 <b>합동도 아니다</b>.', mode: 'face' },
    { k: 'pentEq', title: '(2) 정다각형 오각기둥', why: '면이 모두 정다각형이지만 정오각형과 정사각형이 섞여 있어 <b>합동이 아니다</b>.', mode: 'face' },
    { k: 'bi3',    title: '(3) 삼각쌍뿔', why: '면은 모두 합동인 정삼각형이지만, <b>꼭짓점에 모인 면의 개수가 다르다</b> (3개·4개).', mode: 'vert' }
  ];

  var top3 = el('div', '');
  top3.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;height:250px;flex:0 0 250px;';
  wrap.appendChild(top3);

  var cards = ITEMS.map(function (it) {
    var box = el('div', '');
    box.style.cssText = 'position:relative;background:var(--panel);border:1.5px solid var(--line);border-radius:12px;overflow:hidden;min-height:155px;';
    var tagEl = el('div', 'tag', it.title);
    var cv = el('canvas', '');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    box.appendChild(cv); box.appendChild(tagEl);
    top3.appendChild(box);
    return { it: it, cv: cv, mat: matMul(matRotX(0.32), matRotY(0.45)) };
  });

  var bot = el('div', 'panel');
  bot.style.cssText = 'flex:1;min-height:0;overflow:auto;padding:12px 16px;';
  wrap.appendChild(bot);

  var st = { rev: [false, false, false], colorHint: true };
  var ctrl = el('div', 'row');
  var bAll = el('button', 'primary', '이유 완성본 모두 열기 / 가리기');
  var bCol = el('button', 'pick mini sel', '근거 색칠 켜기/끄기');
  ctrl.appendChild(bAll); ctrl.appendChild(bCol);
  ctrl.appendChild(el('span', 'note', '각 칸을 눌러 학습지 1쪽 ③번 표를 함께 정리해 보세요.'));
  bot.appendChild(ctrl);
  var tbl = el('div', 'tabwrap'); bot.appendChild(tbl);

  function draw() {
    var h = '<table class="ctab big"><tr>' + ITEMS.map(function (it) { return '<th>' + it.title + '</th>'; }).join('') + '</tr><tr>';
    h += ITEMS.map(function (it, i) {
      return '<td data-i="' + i + '" class="' + (st.rev[i] ? 'rev' : 'q') + '" style="text-align:left;vertical-align:top;padding:12px 14px;line-height:1.55;">' + (st.rev[i] ? it.why : '? (눌러서 이유 공개)') + '</td>';
    }).join('') + '</tr></table>';
    tbl.innerHTML = h;
  }
  tbl.addEventListener('click', function (e) {
    var td = e.target.closest('td[data-i]'); if (!td) return;
    var idx = Number(td.dataset.i); st.rev[idx] = !st.rev[idx]; draw();
  });
  bAll.onclick = function () {
    var all = st.rev.every(Boolean);
    st.rev = [!all, !all, !all]; draw();
  };
  bCol.onclick = function () { st.colorHint = !st.colorHint; bCol.classList.toggle('sel', st.colorHint); };
  draw();
  return {
    frame: function (dt, col) {
      if (typeof G3 !== 'undefined' && G3) G3.hide();
      cards.forEach(function (c) {
        c.mat = matMul(c.mat, matRotY(dt * 0.0005));
        if (fit(c.cv)) {
          var opt = st.colorHint ? (c.it.mode === 'face' ? { faceMode: true } : { vertMode: true }) : {};
          drawSolidStyled(c.cv, solidOf(c.it.k), c.mat, 0.4, opt, col);
        }
      });
    },
    primary: function () {
      var nx = st.rev.indexOf(false);
      if (nx >= 0) { st.rev[nx] = true; draw(); } else bAll.onclick();
    }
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
  var fAllRow = el('div', 'row');
  var bFanAll = el('button', 'primary', '학습지 표 완성본 모두 열기 / 가리기');
  fAllRow.appendChild(bFanAll); panel.appendChild(fAllRow);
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
    var h = '<table class="ctab"><tr><th>면의 모양 (한 내각)</th>' + [3, 4, 5, 6].map(function (k) { return '<th>' + k + '개</th>'; }).join('') + '</tr>';
    [3, 4, 5, 6].forEach(function (m) {
      var a1 = (m - 2) * 180 / m;
      h += '<tr><th>정' + NAMES[m] + '형 (' + a1 + '°)</th>' + [3, 4, 5, 6].map(function (k) {
        var key = m + '_' + k, s2 = st.seen[key], tot = a1 * k;
        var txt = s2 ? (tot + '° (' + (s2 === 'ok' ? '○' : '✕') + ')') : '·';
        return '<td data-mk="' + key + '" class="' + (s2 ? (s2 === 'ok' ? 'okc' : 'noc') : 'nb') + '" style="cursor:pointer">' + txt + '</td>';
      }).join('') + '</tr>';
    });
    tbl.innerHTML = h + '</table>';
    var oks = Object.keys(st.seen).filter(function (k) { return st.seen[k] === 'ok'; }).length;
    note.hidden = oks < 5;
    note.innerHTML = '한 꼭짓점에 면이 최소 <b>3개</b> 이상, 내각의 합이 <b>360°</b> 미만이어야 입체가 된다 → <b>단 5가지뿐!</b>';
  }
  tbl.addEventListener('click', function (e) {
    var td = e.target.closest('td[data-mk]'); if (!td) return;
    var p = td.dataset.mk.split('_'); st.m = Number(p[0]); st.k = Number(p[1]); upd();
  });
  bFanAll.onclick = function () {
    var allKeys = []; [3, 4, 5, 6].forEach(function (m) { [3, 4, 5, 6].forEach(function (k) { allKeys.push(m + '_' + k); }); });
    var allOpen = allKeys.every(function (k) { return !!st.seen[k]; });
    if (allOpen) { st.seen = {}; }
    else { allKeys.forEach(function (key) { var p = key.split('_'), tot = ((Number(p[0]) - 2) * 180 / Number(p[0])) * Number(p[1]); st.seen[key] = tot < 360 ? 'ok' : tot === 360 ? 'flat' : 'over'; }); }
    upd();
  };
  upd(); S.reset(0.22);
  return {
    frame: function (dt, col) { if (S.tick(dt)) render(S.cv, cur().M, S.mat, 0, 0.42, 3, col); },
    primary: function () { if (st.k < 6) st.k++; else if (st.m < 6) { st.m++; st.k = 3; } upd(); }
  };
}

// ---- 학습지 2쪽 3) 연습문제 1 — 정다면체 5종 분석 표 (6열 1:1 완성본) ----
function sceneTable2(main) {
  main.appendChild(el('div', 'scene-head', '<h2>3) 연습문제 1 — 정다면체 5종 분석 표 (학습지 2쪽 ①)</h2>'));
  var two = el('div', 'two t7'); main.appendChild(two);
  var S = attachAlign(Stage(two)), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'tetra', rev: { tetraface: 1, icosaface: 1, tetraf: 1, cubef: 1, octaf: 1, dodecaf: 1, icosaf: 1, tetrav: 1, tetrae: 1, cubev: 1, cubee: 1 } };
  VertexPicker(S, function () { return solidOf(st.k); }, 0.42);
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var row = el('div', 'row'), bAll = el('button', 'primary', '표 완성본 모두 열기 / 가리기'); row.appendChild(bAll); panel.appendChild(row);
  panel.appendChild(el('p', 'note', '학습지 2쪽 ①번 표와 열 순서가 같아요. 도형 이름을 누르면 3D로 확인하고, [표 완성본 모두 열기]로 따라 적게 하세요.'));
  var COLS = [['face', '면의 모양'], ['q', '한 꼭짓점에\n모인 면의 개수'], ['f', '면의 개수'], ['v', '꼭짓점의 개수'], ['e', '모서리의 개수']];
  var V_EXPR = { tetra: '3 + 1 = 4', cube: '4 + 4 = 8', octa: '1 + 4 + 1 = 6', dodeca: '5+5+5+5 = 20', icosa: '1+5+5+1 = 12' };
  var E_EXPR = { tetra: '3 + 3 = 6', cube: '4 + 4 + 4 = 12', octa: '4 + 4 + 4 = 12', dodeca: '5+5+10+5+5 = 30', icosa: '5+5+10+5+5 = 30' };
  function val(k, c) {
    var D = SOLID_DEF[k];
    if (c === 'face') return D.face;
    if (c === 'q') return D.q + '개';
    if (c === 'f') return '<b>' + solidOf(k).F.length + '</b>';
    if (c === 'v') return '<b>' + V_EXPR[k] + '</b>';
    if (c === 'e') return '<b>' + E_EXPR[k] + '</b>';
  }
  function upd() {
    tag.textContent = SOLID_DEF[st.k].name + ' (' + SOLID_DEF[st.k].floors + '층)';
    var h = '<table class="ctab analyze"><tr><th>정다면체<br>(층수)</th>' + COLS.map(function (c) { return '<th class="' + ({ f: 'c-face', e: 'c-edge', v: 'c-vertex' }[c[0]] || '') + '">' + c[1].replace('\n', '<br>') + '</th>'; }).join('') + '</tr>';
    REG5.forEach(function (k) {
      h += '<tr data-row="' + k + '"' + (k === st.k ? ' class="cur"' : '') + '><th class="rowpick">' + SOLID_DEF[k].name + '<br><small>(' + SOLID_DEF[k].floors + '층)</small></th>' + COLS.map(function (c) { var key = k + c[0], on = st.rev[key]; return '<td data-k="' + key + '" class="' + (on ? 'rev' : 'q') + '">' + (on ? val(k, c[0]) : '?') + '</td>'; }).join('') + '</tr>';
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
var SECS = ['도입 · 1) 떠올려봅시다', '2) 주요개념 1', '3) 연습문제 1', '4) 주요개념 2 · 5) 전개도', '도전 (4쪽 심화)'];
var SCENES = [
  { sec: 0, title: '표지 (5개 정다면체)', mount: sceneCover2 },
  { sec: 0, title: '도입: 초고층 건물 & 정다면체 층수 퀴즈', mount: sceneFloorQuiz2, ws: '도입 퀴즈' },
  { sec: 0, title: '학습목표', mount: sceneGoal2, ws: '학습목표' },
  { sec: 0, title: '1) 떠올려봅시다 표 (정사면체·정육면체)', mount: sceneRecallTable2, ws: '1쪽 1) ① 표' },
  { sec: 1, title: '정다각형 떠올리기', mount: scenePolygons, ws: '2) 생각열기' },
  { sec: 1, title: '조건 ① 면 비교 (직육면체 · 정다각형 오각기둥)', mount: sceneCondFace, ws: '1쪽 2) 탐구' },
  { sec: 1, title: '조건 ② 꼭짓점 · 정면 대칭 대비 (삼각쌍뿔)', mount: sceneCondVert, ws: '1쪽 2) 탐구' },
  { sec: 1, title: '2) ② 정다면체의 뜻 (4빈칸)', mount: sceneDefine2, ws: '1쪽 2) ②' },
  { sec: 1, title: '2) ③ 반례 3종 이유 정리 표', mount: sceneCounterTable2, ws: '1쪽 2) ③ 표' },
  { sec: 1, title: '처음 보는 입체 판정하기 (확인)', mount: sceneApply2, ws: '개념 확인' },
  { sec: 2, title: '이름 찾기 · 한 꼭짓점에 모인 면', mount: sceneVertex, ws: '3) 연습문제 1' },
  { sec: 2, title: '5종 층으로 세기 (점 먼저 → 선 잇기)', mount: sceneLevels({ title: '3) 연습문제 1 — 5종 정다면체 층으로 세기', shapes: REG5, lf: 'vf', lead: '먼저 <b>1층 점 → 2층 점 → 3층 점</b> 순으로 꼭짓점을 쌓고, 그다음 <b>선(모서리)</b>을 아래부터 이어 보세요. 정십이·정이십면체는 탑뷰로 엇갈림(10개)을 확인해요.' }), ws: '2쪽 3) 탐구' },
  { sec: 2, title: '접어서 쌓기', mount: sceneBuild, ws: '2쪽 3) 탐구' },
  { sec: 2, title: '3) ① 정다면체 5종 분석 표 (6열 완성본)', mount: sceneTable2, ws: '2쪽 3) ① 표' },
  { sec: 3, title: '4) ② 왜 다섯 가지뿐일까? (표 완성본)', mount: sceneFan, ws: '2쪽 4) ② 표' },
  { sec: 3, title: '5) ③ 정팔면체 전개도 접기 (점 A · 마주 보는 면)', mount: sceneOctNet, ws: '2쪽 5) ③' },
  { sec: 3, title: '쌍뿔 가족 비교 (보충)', mount: sceneBipyr, ws: '보충 · 대칭' },
  { sec: 4, title: '도전: 면 × 변 ÷ 2 (축구공·중복 세기)', mount: sceneCheck, ws: '4쪽 도전 ①·③' },
  { sec: 4, title: '도전: 정다면체의 쌍대 관계', mount: sceneDual2, ws: '4쪽 도전 ②' },
  { sec: 4, title: '도전: 오일러 공식 (v − e + f = 2)', mount: sceneEuler2, ws: '4쪽 도전 ③' },
  { sec: 4, title: '도전: 원과 등분점', mount: sceneCircles, ws: '심화 보너스' }
];
startLesson(SECS, SCENES);