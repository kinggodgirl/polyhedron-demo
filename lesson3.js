// 회전체 3차시 — 장면과 도형. 공통 엔진(core.js) + 2D·3D 듀얼 엔진(engine3d.js) 지원.
// 흐름(학습지 4쪽판): 도입(도자기·오늘의 목표·다면체와 구별) → 2) 회전체의 뜻 → 3) 회전체 그리기(디딤돌 → 교과서 → 쌍둥이)
//       → 4) 단면의 성질(세 방향 자르기·수직·축 포함·정리 표·O/X·구) → 5) 단면의 넓이 · 스스로 점검

var LESSON3_PAGE = '교과서 P. 217 ~ 220';   // ← 교과서 쪽수가 다르면 여기만 고치면 돼요

// ================= 돌리는 평면도형 (r, y): r은 회전축에서 떨어진 거리, 반시계 방향 =================
function arcPts(cx, cy, r, a0, a1, n) { var p = []; for (var k = 0; k <= n; k++) { var a = a0 + (a1 - a0) * k / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; }
var PROF = {
  rect: { shape: '직사각형', solid: '원기둥', pts: [[0, -0.95], [0.9, -0.95], [0.9, 0.95], [0, 0.95]], mo: [1] },
  tri: { shape: '직각삼각형', solid: '원뿔', pts: [[0, -0.95], [1, -0.95], [0, 0.95]], mo: [1] },
  trap: { shape: '직각사다리꼴', solid: '원뿔대', pts: [[0, -0.85], [1.05, -0.85], [0.5, 0.85], [0, 0.85]], mo: [1] },
  semi: { shape: '반원', solid: '구', pts: arcPts(0, 0, 1.05, -Math.PI / 2, Math.PI / 2, 40), mo: [] },
  quarter: { shape: '사분원', solid: '반구', pts: [[0, -0.5]].concat(arcPts(0, -0.5, 1.15, 0, Math.PI / 2, 30)), mo: [] },
  hole: { shape: '축에서 떨어진 직사각형', solid: '가운데가 뚫린 원기둥', pts: [[0.45, -0.85], [1.05, -0.85], [1.05, 0.85], [0.45, 0.85]], mo: [1, 3] },
  kite: { shape: '축에 한 변이 붙은 삼각형', solid: '원뿔 두 개를 붙인 모양', pts: [[0, -1.05], [0.85, 0], [0, 1.05]], mo: [0, 1] },
  donut: { shape: '축에서 떨어진 원', solid: '도넛 모양 (원환체)', pts: arcPts(0.72, 0, 0.38, -Math.PI, Math.PI, 36).slice(0, 36), mo: [] },
  cup: { shape: 'ㄴ자 모양', solid: '컵 모양', pts: [[0, -0.95], [1, -0.95], [1, 0.95], [0.78, 0.95], [0.78, -0.7], [0, -0.7]], mo: [1, 3] },
  capsule: { shape: '직사각형 + 사분원', solid: '원기둥 위에 반구', pts: [[0, -1.05], [0.72, -1.05], [0.72, 0.3]].concat(arcPts(0, 0.3, 0.72, 0, Math.PI / 2, 20).slice(1)), mo: [1] },
  semiR: { shape: '반원 (지름이 축)', solid: '구', pts: arcPts(0, 0, 1.05, -Math.PI / 2, Math.PI / 2, 40), mo: [] },
  invTri: { shape: '뒤집힌 직각삼각형', solid: '거꾸로 된 원뿔', pts: [[0, -0.95], [0.95, 0.95], [0, 0.95]], mo: [0] },
  invTrap: { shape: '뒤집힌 직각사다리꼴', solid: '거꾸로 된 원뿔대', pts: [[0, -0.85], [0.5, -0.85], [1.05, 0.85], [0, 0.85]], mo: [1] },
  stair: { shape: '계단 모양 도형', solid: '2단 원기둥 (케이크 모양)', pts: [[0, -0.9], [0.95, -0.9], [0.95, 0.05], [0.5, 0.05], [0.5, 0.9], [0, 0.9]], mo: [1, 3] }
};
Object.keys(PROF).forEach(function (k) { var P = PROF[k], R = 0; P.pts.forEach(function (p) { R = Math.max(R, Math.hypot(p[0], p[1])); }); P.R = R * 1.04; P.key = k; });

// 오목 다각형(컵 모양 등)도 3D에서 깔끔하게 채우기 위한 2D 귀 자르기 삼각분할
function earClip2D(pts) {
  var n = pts.length;
  if (n <= 3) return n === 3 ? [[0, 1, 2]] : [];
  var area = 0;
  for (var i = 0; i < n; i++) { var a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  var idxs = []; for (var k = 0; k < n; k++) idxs.push(k);
  if (area < 0) idxs.reverse();
  function cross2(o, p, q) { return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]); }
  function inTri(p, a, b, c) {
    var d1 = cross2(p, a, b), d2 = cross2(p, b, c), d3 = cross2(p, c, a);
    return !((d1 < -1e-9 || d2 < -1e-9 || d3 < -1e-9) && (d1 > 1e-9 || d2 > 1e-9 || d3 > 1e-9));
  }
  var tris = [], guard = n * n;
  while (idxs.length > 3 && guard-- > 0) {
    var cut = false;
    for (var m = 0; m < idxs.length; m++) {
      var i0 = idxs[(m - 1 + idxs.length) % idxs.length], i1 = idxs[m], i2 = idxs[(m + 1) % idxs.length];
      var A = pts[i0], B = pts[i1], C = pts[i2];
      if (cross2(A, B, C) <= 1e-9) continue;
      var ok = true;
      for (var t = 0; t < idxs.length; t++) {
        var it = idxs[t]; if (it === i0 || it === i1 || it === i2) continue;
        if (inTri(pts[it], A, B, C)) { ok = false; break; }
      }
      if (ok) { tris.push([i0, i1, i2]); idxs.splice(m, 1); cut = true; break; }
    }
    if (!cut) break;
  }
  if (idxs.length === 3) tris.push([idxs[0], idxs[1], idxs[2]]);
  return tris;
}

// 평면도형을 회전축(y축) 둘레로 a0부터 theta만큼 돌린 입체.
// 부드러운 곡면 법선(M.VN)을 계산해 2D·3D 모두에서 구·원기둥·원뿔·도넛이 매끄럽게 표현된다.
function sweepMesh(pts, theta, a0, seg, R, tintEdge) {
  var full = theta >= 2 * Math.PI - 1e-6, n = pts.length;
  var steps = full ? seg : Math.max(1, Math.ceil(seg * theta / (2 * Math.PI)));
  var V = [], idx = [], F = [], tint = [], VN = [];
  var area = 0;
  for (var ai = 0; ai < n; ai++) { var pa = pts[ai], pb = pts[(ai + 1) % n]; area += pa[0] * pb[1] - pb[0] * pa[1]; }
  var ccw = area >= 0 ? 1 : -1;

  // 각 변의 2D 바깥 법선 (nr, ny)
  var edgeN = pts.map(function (p, i) {
    var q = pts[(i + 1) % n], dr = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dr, dy) || 1;
    return [ccw * dy / l, -ccw * dr / l];
  });
  function vNorm2D(edgeIdx, vertIdx) {
    var e1 = edgeN[edgeIdx], prev = (edgeIdx - 1 + n) % n, next = (edgeIdx + 1) % n;
    var other = vertIdx === edgeIdx ? edgeN[prev] : edgeN[next];
    if (e1[0] * other[0] + e1[1] * other[1] > 0.9) {   // ~25° 이내로 매끄럽게 이어진 곡선(구·도넛 등)
      var sr = e1[0] + other[0], sy = e1[1] + other[1], sl = Math.hypot(sr, sy) || 1;
      return [sr / sl, sy / sl];
    }
    return e1;
  }

  var angles = [];
  for (var j0 = 0; j0 <= steps; j0++) angles.push(a0 + theta * j0 / steps);
  pts.forEach(function (p, i) {
    idx.push([]);
    if (p[0] < 1e-6) { var id = V.length; V.push([0, p[1], 0]); for (var j = 0; j <= steps; j++) idx[i].push(id); return; }
    for (var j2 = 0; j2 <= steps; j2++) {
      if (full && j2 === steps) { idx[i].push(idx[i][0]); continue; }
      var a = angles[j2]; idx[i].push(V.length); V.push([p[0] * Math.cos(a), p[1], -p[0] * Math.sin(a)]);
    }
  });

  var smooth = seg >= 24;
  if (theta > 1e-6) for (var i = 0; i < n; i++) {
    var i2 = (i + 1) % n, tt = tintEdge ? !!tintEdge(i) : false;
    var flatHoriz = Math.abs(pts[i2][1] - pts[i][1]) < 1e-6;
    var nA2 = vNorm2D(i, i), nB2 = vNorm2D(i, i2);
    for (var j = 0; j < steps; j++) {
      var raw = [idx[i][j], idx[i2][j], idx[i2][j + 1], idx[i][j + 1]];
      var aL = angles[j], aR = angles[j + 1];
      var nRaw = [
        [nA2[0] * Math.cos(aL), nA2[1], -nA2[0] * Math.sin(aL)],
        [nB2[0] * Math.cos(aL), nB2[1], -nB2[0] * Math.sin(aL)],
        [nB2[0] * Math.cos(aR), nB2[1], -nB2[0] * Math.sin(aR)],
        [nA2[0] * Math.cos(aR), nA2[1], -nA2[0] * Math.sin(aR)]
      ];
      var f = [], vn = [];
      for (var q = 0; q < 4; q++) {
        var k = raw[q];
        if (f[f.length - 1] !== k && f[0] !== k) { f.push(k); vn.push(nRaw[q]); }
      }
      if (f.length >= 3) { F.push(f); tint.push(tt); VN.push(smooth && !flatHoriz ? vn : null); }
    }
  }
  if (!full) {
    // 오목 평면도형(컵 등)도 3D에서 깨지지 않게 삼각분할로 단면 생성
    var caps = earClip2D(pts);
    caps.forEach(function (t) {
      F.push([idx[t[2]][0], idx[t[1]][0], idx[t[0]][0]]); tint.push(true); VN.push(null);
      if (theta > 1e-6) { F.push([idx[t[0]][steps], idx[t[1]][steps], idx[t[2]][steps]]); tint.push(true); VN.push(null); }
    });
  }
  var vol = 0;
  F.forEach(function (f) { for (var k = 1; k + 1 < f.length; k++) { var A = V[f[0]], B = V[f[k]], C = V[f[k + 1]]; vol += A[0] * (B[1] * C[2] - B[2] * C[1]) - A[1] * (B[0] * C[2] - B[2] * C[0]) + A[2] * (B[0] * C[1] - B[1] * C[0]); } });
  if (vol < 0) {
    F = F.map(function (f) { return f.slice().reverse(); });
    VN = VN.map(function (vn) { return vn ? vn.slice().reverse() : null; });
  }
  var M = finish({ V: V, F: F });
  M.open = theta <= 1e-6;
  M.tint = tint;
  if (smooth) M.VN = VN;
  // 단면 삼각분할 내부 대각선 숨기기
  if (!full && pts.length > 3) {
    M.E.forEach(function (e) {
      if (e.f.length === 2 && tint[e.f[0]] && tint[e.f[1]] && dot(M.N[e.f[0]], M.N[e.f[1]]) > 0.999) e.sharp = false;
    });
  }
  M.c = [0, 0, 0]; M.R = R; M.VF = null; prep(M);
  return M;
}

var MESH_CACHE = {};
function meshOf(key, theta, a0, seg, extra, tintEdge, pts) {
  theta = theta > 2 * Math.PI - 0.01 ? 2 * Math.PI : Math.round(theta * 1000) / 1000; a0 = Math.round((a0 || 0) * 1000) / 1000;
  var ck = key + '|' + theta.toFixed(3) + '|' + (a0 || 0).toFixed(3) + '|' + (seg || 64) + '|' + (extra || '');
  if (!MESH_CACHE[ck]) {
    var ks = Object.keys(MESH_CACHE); if (ks.length > 300) MESH_CACHE = {};
    MESH_CACHE[ck] = sweepMesh(pts || PROF[key].pts, theta, a0 || 0, seg || 64, PROF[key].R, tintEdge);
  }
  return MESH_CACHE[ck];
}
function clipBelow(pts, h) {
  var out = [], n = pts.length;
  for (var i = 0; i < n; i++) {
    var A = pts[i], B = pts[(i + 1) % n], ina = A[1] <= h + 1e-9, inb = B[1] <= h + 1e-9;
    if (ina) out.push(A);
    if (ina !== inb) { var t = (h - A[1]) / (B[1] - A[1]); out.push([A[0] + (B[0] - A[0]) * t, h]); }
  }
  return out;
}
function clipAbove(pts, h) {
  var out = [], n = pts.length;
  for (var i = 0; i < n; i++) {
    var A = pts[i], B = pts[(i + 1) % n], ina = A[1] >= h - 1e-9, inb = B[1] >= h - 1e-9;
    if (ina) out.push(A);
    if (ina !== inb) { var t = (h - A[1]) / (B[1] - A[1]); out.push([A[0] + (B[0] - A[0]) * t, h]); }
  }
  return out;
}
function crossAt(pts, h) {
  var xs = [], n = pts.length;
  for (var i = 0; i < n; i++) { var A = pts[i], B = pts[(i + 1) % n]; if ((A[1] > h) !== (B[1] > h)) { var t = (h - A[1]) / (B[1] - A[1]); xs.push(A[0] + (B[0] - A[0]) * t); } }
  xs.sort(function (a, b) { return a - b; });
  var iv = []; for (var k = 0; k + 1 < xs.length; k += 2) iv.push([xs[k], xs[k + 1]]);
  return iv;
}

// ================= 그리기 도우미 =================
function projOf(cv, R, mat, frac) {
  var W = cv._w, H = cv._h, sc = Math.min(W, H) * frac / R, rot = rotFn(mat);
  return function (p) { var r = rot(p[0], p[1], p[2]); return { x: W / 2 + r[0] * sc, y: H / 2 - r[1] * sc, z: r[2] }; };
}
function polyline(ctx, P, pts3, close) { ctx.beginPath(); pts3.forEach(function (p, j) { var q = P(p); j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }); if (close) ctx.closePath(); }
function drawAxis(cv, R, mat, frac, col, labelOn) {
  var ctx = cv.getContext('2d'), P = projOf(cv, R, mat, frac), a = P([0, -R * 1.18, 0]), b = P([0, R * 1.18, 0]);
  ctx.save(); ctx.setLineDash([12, 7]); ctx.lineWidth = 3; ctx.strokeStyle = col.bad; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
  if (labelOn) { var fs = Math.max(15, Math.min(cv._w, cv._h) * 0.038); ctx.font = fs + 'px ' + css('--display'); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = col.panel; ctx.strokeText('회전축', b.x + 10, b.y + 6); ctx.fillStyle = col.bad; ctx.fillText('회전축', b.x + 10, b.y + 6); }
  ctx.restore();
}
function at3(p, a) { return [p[0] * Math.cos(a), p[1], -p[0] * Math.sin(a)]; }
function drawGen(cv, prof, a, R, mat, frac, col, showMo) {
  var ctx = cv.getContext('2d'), P = projOf(cv, R, mat, frac);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  polyline(ctx, P, prof.pts.map(function (p) { return at3(p, a); }), true);
  ctx.globalAlpha = 0.25; ctx.fillStyle = col.glass; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 3.5; ctx.strokeStyle = col.glass; ctx.stroke();
  if (showMo) prof.mo.forEach(function (i) {
    var A = at3(prof.pts[i], a), B = at3(prof.pts[(i + 1) % prof.pts.length], a);
    polyline(ctx, P, [A, B]); ctx.lineWidth = 7; ctx.strokeStyle = 'rgb(112, 72, 232)'; ctx.stroke();
  });
  ctx.restore();
}
function shapeSVG(prof, w, h, mirror) {
  var R = prof.R, s = Math.min(w, h) / (2.4 * R), cx = w / 2 - (mirror ? 0 : R * s * 0.45), cy = h / 2;
  function pt(p, m) { return ((m ? -p[0] : p[0]) * s + cx).toFixed(1) + ',' + (cy - p[1] * s).toFixed(1); }
  var body = '<polygon points="' + prof.pts.map(function (p) { return pt(p); }).join(' ') + '" fill="var(--edge)" fill-opacity=".22" stroke="var(--edge)" stroke-width="2.5" stroke-linejoin="round"/>';
  if (mirror) body += '<polygon points="' + prof.pts.map(function (p) { return pt(p, 1); }).join(' ') + '" fill="var(--edge)" fill-opacity=".22" stroke="var(--edge)" stroke-width="2.5" stroke-linejoin="round"/>';
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><line x1="' + cx + '" y1="4" x2="' + cx + '" y2="' + (h - 4) + '" stroke="var(--bad)" stroke-width="2" stroke-dasharray="6 4"/>' + body + '</svg>';
}
function paintSection(cv, col, kind, prof, h, showDiam) {
  if (!fit(cv)) return;
  var ctx = cv.getContext('2d'), W = cv._w, H = cv._h, d = cv._d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
  var R = prof.R, s = Math.min(W, H) * 0.4 / R, ox = W / 2, oy = H / 2;
  ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = col.glass; ctx.fillStyle = 'rgba(28, 126, 214, .25)';
  if (kind === 'perp') {
    var iv = crossAt(prof.pts, h);
    if (!iv.length) { ctx.fillStyle = col.fg; ctx.font = '16px ' + css('--display'); ctx.textAlign = 'center'; ctx.fillText('자른 면이 없어요', ox, oy); return; }
    iv.forEach(function (q) {
      ctx.beginPath(); ctx.arc(ox, oy, Math.max(1.5, q[1] * s), 0, Math.PI * 2); ctx.closePath();
      if (q[0] > 1e-6) { ctx.moveTo(ox + q[0] * s, oy); ctx.arc(ox, oy, q[0] * s, 0, Math.PI * 2, true); ctx.closePath(); }
      ctx.fill('evenodd'); ctx.stroke();
      if (q[0] > 1e-6) { ctx.beginPath(); ctx.arc(ox, oy, q[0] * s, 0, Math.PI * 2); ctx.stroke(); }
    });
    ctx.beginPath(); ctx.arc(ox, oy, 4, 0, Math.PI * 2); ctx.fillStyle = col.bad; ctx.fill();
  } else {
    [1, -1].forEach(function (m) { ctx.beginPath(); prof.pts.forEach(function (p, j) { var x = ox + m * p[0] * s, y = oy - p[1] * s; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    ctx.setLineDash([8, 6]); ctx.strokeStyle = col.bad; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ox, oy - R * s * 1.08); ctx.lineTo(ox, oy + R * s * 1.08); ctx.stroke(); ctx.setLineDash([]);
    if (showDiam) {
      var maxR = 0, minY = 1e9;
      prof.pts.forEach(function (p) { if (p[0] > maxR) maxR = p[0]; if (p[1] < minY) minY = p[1]; });
      var yB = Math.min(H - 18, oy - minY * s + 12);
      ctx.strokeStyle = col.face; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(ox - maxR * s, yB); ctx.lineTo(ox + maxR * s, yB); ctx.stroke();
      ctx.font = '700 14px ' + css('--display'); ctx.fillStyle = col.face; ctx.textAlign = 'center';
      ctx.fillText('반지름 r + 반지름 r = 지름 2r', ox, yB - 6);
    }
  }
}
function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

// 나란히 동기 회전 비교용 2개 무대 (2D 전용 — WebGL 싱글턴 충돌 방지)
function DualStage3(holder) {
  var wrap = el('div', 'duo-stage');
  holder.appendChild(wrap);
  var S1 = Stage(wrap, 'yes-box'), S2 = Stage(wrap, 'no-box');
  S1.cv._box = null; S2.cv._box = null;
  S2.el.querySelector('.stage-ctrls').hidden = true;
  S2.el.querySelector('.hint').textContent = '어느 쪽을 돌려도 함께 돌아요';
  function syncFrom(src, dst) { dst.mat = src.mat.slice(); dst.yaw = src.yaw; dst.pitch = src.pitch; dst.spin = src.spin; dst.lockAxis = src.lockAxis; }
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
      S2.mat = S1.mat.slice(); S2.yaw = S1.yaw; S2.pitch = S1.pitch; S2.spin = S1.spin;
      var b = fit(S2.cv);
      return a || b;
    }
  };
}

// ================= 장면들 =================
// 단일 무대는 Stage를 그대로 사용해 2D · 3D 듀얼 엔진 전환을 지원한다 (오버레이는 위쪽 2D 캔버스에 겹침)
function Stage3(holder) { return Stage(holder); }

function sceneCover3(main) {
  var box = el('div', 'cover');
  box.innerHTML = '<div class="cover-txt"><div class="unit">Ⅶ. 입체도형의 성질</div><h1>03. 회전체 <span>3차시</span></h1><div class="page">' + LESSON3_PAGE + '</div><div class="row" style="margin-top:14px"><button type="button" id="cov3-nm">이름 가리기</button></div><div class="cover-hint">→ 키나 [다음]을 눌러 시작해요</div></div><div class="cover-stage"></div>';
  main.appendChild(box);
  var S = Stage3(box.querySelector('.cover-stage')), tag = S.add('tag'), KS = ['rect', 'tri', 'trap', 'semi'], st = { k: 0, t: 0, showName: true };
  S.el.querySelector('.stage-ctrls').hidden = true; S.el.querySelector('.hint').hidden = true;
  var bNm = box.querySelector('#cov3-nm');
  bNm.onclick = function () { st.showName = !st.showName; bNm.textContent = st.showName ? '이름 가리기' : '이름 보기'; };
  S.reset(0.35); S.spin = false;
  return {
    frame: function (dt, col) {
      st.t += dt; if (st.t > 4200) { st.t = 0; st.k = (st.k + 1) % KS.length; }
      var P = PROF[KS[st.k]], th = 2 * Math.PI * ease(Math.min(1, st.t / 2600));
      tag.textContent = !st.showName ? (st.k + 1) + ' / 4' : (th >= 2 * Math.PI - 1e-6 ? P.solid : P.shape + ' 돌리는 중…');
      if (S.tick(dt)) { render(S.cv, meshOf(P.key, th, 0, 64), S.mat, 0, 0.4, 3, col); drawAxis(S.cv, P.R, S.mat, 0.4, col, false); if (th < 2 * Math.PI - 1e-6) drawGen(S.cv, P, th, P.R, S.mat, 0.4, col, false); }
    },
    primary: function () { bNm.onclick(); }
  };
}
// ================= 도입 퀴즈: 물레로 빚은 한국 전통 도자기 이름 맞히기 (청자 맨 마지막) =================
var POTTERY_QUIZ = [
  {
    id: 'moon', tab: '도자기 ①', name: '조선백자 달항아리',
    q: '보름달처럼 둥근 모양이 매력적인 이 조선 시대 도자기의 이름은 무엇일까요?',
    choices: ['백자 달항아리', '분청사기 병', '청자 매병', '빗살무늬 토기'], ans: 0,
    desc: '<b>백자 달항아리</b>(조선)! 순백의 둥근 곡선이 꼭 <b>구</b>에 가까운 회전체 모양이에요.',
    img: 'data:image/jpeg;base64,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'
  },
  {
    id: 'buncheong', tab: '도자기 ②', name: '분청사기 (조선 전기)',
    q: '회색 흙 위에 흰 흙을 덧칠해 무늬를 새긴 이 조선 전기 도자기의 종류는 무엇일까요?',
    choices: ['고려청자', '분청사기', '조선백자', '옹기'], ans: 1,
    desc: '<b>분청사기</b>! 백자나 청자로 헷갈리기 쉽지만, 청자에서 백자로 넘어가는 시기에 만들어진 우리 전통 도자기예요.',
    img: 'data:image/jpeg;base64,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'
  },
  {
    id: 'bell', tab: '도자기 ③', name: '방울잔 (삼국시대 토기)',
    q: '아래쪽 둥근 받침 안에 구슬이 들어 있어 흔들면 소리가 나는 이 삼국시대 토기의 이름은?',
    choices: ['굽다리 접시', '방울잔', '청자 주전자', '화로'], ans: 1,
    desc: '<b>방울잔</b>! 컵과 굽다리 받침이 하나로 이어진 멋진 복합 회전체예요.',
    img: 'data:image/jpeg;base64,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'
  },
  {
    id: 'celadon', tab: '도자기 ④', name: '청자 상감운학문 매병 (고려)',
    q: '어깨가 넓고 허리가 잘록한 곡선에 구름과 학 무늬를 새긴 이 고려청자의 이름은 무엇일까요?',
    choices: ['청자 상감운학문 매병', '백자 청화 매병', '분청사기 어문 병', '신라 장경호'], ans: 0,
    desc: '<b>청자 상감운학문 매병</b>! 이 네 도자기는 모두 <b>물레(회전축)</b>로 360° 돌려 만든 <b>회전체</b>예요. 가로로 자르면 <b>원</b>, 세로로 자르면 <b>데칼코마니(선대칭)</b>!',
    img: 'data:image/jpeg;base64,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'
  }
];

function scenePotteryQuiz3(main) {
  main.appendChild(el('div', 'scene-head', '<h2>도입 퀴즈 — 이 도자기의 이름은? (모두 물레로 돌린 회전체!)</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage(two), big = S.add('big'), tag = S.add('tag'), stamp = S.add('stamp');
  var photoWrap = el('div', 'photo-stage');
  photoWrap.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0f172a;border-radius:inherit;overflow:hidden;z-index:2;';
  var photoImg = el('img', '');
  photoImg.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;display:block;';
  photoWrap.appendChild(photoImg);
  S.el.appendChild(photoWrap);

  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { i: 0, pick: -1, shown: false };
  var qrow = el('div', 'row'), qBtns = [];
  POTTERY_QUIZ.forEach(function (item, idx) {
    var b = el('button', 'pick mini', item.tab);
    b.onclick = function () { load(idx); };
    qrow.appendChild(b); qBtns.push(b);
  });
  panel.appendChild(qrow);
  var leadEl = el('p', 'lead', ''); panel.appendChild(leadEl);
  var opts = el('div', 'quiz-opts'); panel.appendChild(opts);
  var arow = el('div', 'row'), bRev = el('button', 'primary', '정답 공개'), bNext = el('button', '', '다음 도자기 →');
  arow.appendChild(bRev); arow.appendChild(bNext); panel.appendChild(arow);
  var out = el('p', 'callout'); out.hidden = true; panel.appendChild(out);

  function load(i) { st.i = i; st.pick = -1; st.shown = false; upd(); }
  function upd() {
    var P = POTTERY_QUIZ[st.i];
    qBtns.forEach(function (b, idx) { b.classList.toggle('sel', idx === st.i); });
    photoImg.src = P.img;
    photoImg.alt = P.name;
    tag.textContent = st.shown ? P.name : P.tab + ' · 이름 맞히기';
    leadEl.innerHTML = P.q;
    big.innerHTML = st.shown ? '<span class="layer-badge l1">정답 · ' + P.choices[P.ans] + '</span>' : '';
    stamp.className = st.shown ? 'stamp yes' : 'stamp';
    stamp.textContent = st.shown ? P.choices[P.ans] + '!' : '';
    opts.innerHTML = P.choices.map(function (txt, idx) {
      var cls = 'qopt';
      if (st.shown) cls += (idx === P.ans ? ' ok' : (st.pick === idx ? ' no' : ''));
      else if (st.pick === idx) cls += ' sel';
      return '<button type="button" class="' + cls + '" data-idx="' + idx + '">' + (idx + 1) + '. ' + txt + '</button>';
    }).join('');
    bRev.textContent = st.shown ? '정답 가리기' : '정답 공개';
    out.hidden = !st.shown;
    if (st.shown) out.innerHTML = P.desc;
  }
  opts.addEventListener('click', function (e) { var b = e.target.closest('button[data-idx]'); if (!b || st.shown) return; st.pick = Number(b.dataset.idx); upd(); });
  bRev.onclick = function () { st.shown = !st.shown; if (st.shown) anim(stamp, 'pop'); upd(); };
  bNext.onclick = function () { load((st.i + 1) % POTTERY_QUIZ.length); };
  load(0);
  return {
    frame: function () { if (typeof G3 !== 'undefined' && G3 && S.cv._box) G3.hide(); },
    primary: function () { if (!st.shown) bRev.onclick(); else bNext.onclick(); }
  };
}


// ---- 도입: 각기둥의 옆면을 늘려 보자 (층마다 다각형 → 층마다 원) ----
function sceneMoreSides(main) {
  main.appendChild(el('div', 'scene-head', '<h2>지난 시간 떠올리기 — 옆면을 자꾸 늘리면?</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), big = S.add('big'), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { kind: 'rect', n: 4, h: 0.2 };
  var KIND = [['rect', '각기둥'], ['tri', '각뿔'], ['trap', '각뿔대']], NS = [3, 4, 6, 8, 12, 24, 64];
  panel.appendChild(el('p', 'lead', '지난 시간에는 입체도형을 <b>층</b>으로 나눠 봤어요. 옆면의 개수를 늘리면 층의 모양은 어떻게 될까요?'));
  var r1 = el('div', 'row'), kb = {}; KIND.forEach(function (k) { var b = el('button', 'pick mini', k[1]); b.onclick = function () { st.kind = k[0]; upd(); }; r1.appendChild(b); kb[k[0]] = b; }); panel.appendChild(r1);
  var r2 = el('div', 'row'), nb = {}; r2.appendChild(el('span', 'note', '옆면')); NS.forEach(function (n) { var b = el('button', 'pick mini', n === 64 ? '아주 많이' : n + '개'); b.onclick = function () { st.n = n; upd(); }; r2.appendChild(b); nb[n] = b; }); panel.appendChild(r2);
  var r3 = el('div', 'row'), rng = el('input'); rng.type = 'range'; rng.min = -90; rng.max = 90; rng.value = 20; r3.appendChild(el('span', 'note', '층의 높이')); r3.appendChild(rng); panel.appendChild(r3);
  rng.oninput = function () { st.h = rng.value / 100; upd(); };
  var out = el('p', 'callout'); panel.appendChild(out);
  var NM = { rect: ['각기둥', '원기둥'], tri: ['각뿔', '원뿔'], trap: ['각뿔대', '원뿔대'] };
  function upd() {
    Object.keys(kb).forEach(function (k) { kb[k].classList.toggle('sel', k === st.kind); }); NS.forEach(function (n) { nb[n].classList.toggle('sel', n === st.n); });
    var circ = st.n === 64, nm = circ ? NM[st.kind][1] : (NAMES[st.n] || st.n + '각') + NM[st.kind][0].slice(1);
    tag.textContent = nm;
    big.innerHTML = '<span class="layer-badge l1">층의 모양 · ' + (circ ? '원' : (NAMES[st.n] ? NAMES[st.n] + '형' : st.n + '각형')) + '</span>';
    out.innerHTML = circ ? '옆면이 아주 많아지면 층마다 <b>원</b>이 돼요. 이런 입체도형은 다면체가 아니에요. 오늘은 <b>층마다 원인 입체도형</b>을 만나요.' : '층마다 <b>' + (NAMES[st.n] ? NAMES[st.n] + '형' : st.n + '각형') + '</b>이에요. 옆면을 더 늘리면?';
  }
  upd(); S.reset(0.42);
  return {
    frame: function (dt, col) {
      if (!S.tick(dt)) return;
      var P = PROF[st.kind], M = meshOf(st.kind, 2 * Math.PI, Math.PI / st.n * (st.n === 4 ? 1 : 0.5), st.n);
      render(S.cv, M, S.mat, 0, 0.42, 3, col);
      var iv = crossAt(P.pts, st.h); if (!iv.length) return;
      var r = iv[iv.length - 1][1], ring = [], a0 = Math.PI / st.n * (st.n === 4 ? 1 : 0.5);
      for (var j = 0; j <= st.n; j++) { var a = a0 + 2 * Math.PI * j / st.n; ring.push([r * Math.cos(a), st.h, -r * Math.sin(a)]); }
      var ctx = S.cv.getContext('2d'), Pj = projOf(S.cv, P.R, S.mat, 0.42);
      polyline(ctx, Pj, ring, true); ctx.fillStyle = 'rgba(28, 126, 214, .28)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgb(28, 126, 214)'; ctx.stroke();
    },
    primary: function () { var i = NS.indexOf(st.n); st.n = NS[(i + 1) % NS.length]; upd(); }
  };
}

// ---- 평면도형을 돌려서 만들기 ----
function sceneSpin(main) {
  main.appendChild(el('div', 'scene-head', '<h2>평면도형을 한 직선을 축으로 돌려 보면?</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), big = S.add('big'), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var KS = ['rect', 'tri', 'trap', 'semi'], st = { k: 'rect', th: 0, play: 0, from: 0 };
  panel.appendChild(el('p', 'lead', '빨간 점선을 축으로 평면도형을 <b>한 바퀴</b> 돌려요. 돌리기 전에 어떤 입체도형이 생길지 먼저 말해 보세요.'));
  var r1 = el('div', 'shapes'), kb = {};
  KS.forEach(function (k) { var b = el('button', 'pick shp', shapeSVG(PROF[k], 64, 56) + '<span>' + PROF[k].shape + '</span>'); b.onclick = function () { st.k = k; st.th = 0; st.play = 0; upd(); }; r1.appendChild(b); kb[k] = b; });
  panel.appendChild(r1);
  var r2 = el('div', 'row'), bPlay = el('button', 'primary', '▶ 한 바퀴 돌리기'), rng = el('input'); rng.type = 'range'; rng.min = 0; rng.max = 360; rng.value = 0;
  r2.appendChild(bPlay); r2.appendChild(rng); panel.appendChild(r2);
  var deg = el('p', 'note'); panel.appendChild(deg);
  var out = el('div', 'callout'); panel.appendChild(out);
  bPlay.onclick = function () { st.from = st.th >= 2 * Math.PI - 1e-6 ? 0 : st.th; st.play = performance.now(); };
  rng.oninput = function () { st.play = 0; st.th = rng.value / 180 * Math.PI; upd(); };
  function upd() {
    Object.keys(kb).forEach(function (k) { kb[k].classList.toggle('sel', k === st.k); });
    var P = PROF[st.k], done = st.th >= 2 * Math.PI - 1e-6, dg = Math.round(st.th * 180 / Math.PI);
    rng.value = dg; deg.textContent = '돌린 각: ' + dg + '°';
    tag.textContent = done ? P.solid : P.shape;
    big.innerHTML = '';
    out.innerHTML = done
      ? P.shape + '을(를) 한 바퀴 돌리면 <b>' + P.solid + '</b>이(가) 생겨요.' + (st.k === 'semi' ? ' (반구가 아니라 온전한 구예요!)' : '')
      : '돌리는 동안 평면도형이 지나간 자리가 입체도형이 돼요.';
  }
  upd(); S.reset(0.35); S.spin = false;
  return {
    frame: function (dt, col) {
      if (st.play) { var x = Math.min(1, (performance.now() - st.play) / 3200); st.th = st.from + (2 * Math.PI - st.from) * ease(x); if (x >= 1) { st.play = 0; st.th = 2 * Math.PI; } upd(); }
      if (!S.tick(dt)) return;
      var P = PROF[st.k]; render(S.cv, meshOf(st.k, st.th, 0, 64), S.mat, 0, 0.4, 3, col); drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
      if (st.th < 2 * Math.PI - 1e-6) drawGen(S.cv, P, st.th, P.R, S.mat, 0.4, col, false);
    },
    primary: function () { bPlay.onclick(); }
  };
}

// ---- 회전체의 뜻과 용어 ----
function sceneDefine3(main) {
  main.appendChild(el('div', 'scene-head', '<h2>회전체의 뜻 — 회전축과 모선</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { open: {}, k: 'rect', show: 'mo', a: 0 };
  var PARTS = [['a', '한 직선'], ['b', '회전체'], ['c', '회전축'], ['d', '모선']];
  var sent = el('div', 'sent big2'); panel.appendChild(sent);
  var r1 = el('div', 'row'), kb = {};
  ['rect', 'tri', 'trap', 'semi'].forEach(function (k) { var b = el('button', 'pick mini', PROF[k].solid); b.onclick = function () { st.k = k; upd(); }; r1.appendChild(b); kb[k] = b; });
  panel.appendChild(r1);
  var r2 = el('div', 'row'), bMo = el('button', '', '모선 보기'), bReset = el('button', '', '빈칸 다시 가리기'); r2.appendChild(bMo); r2.appendChild(bReset); panel.appendChild(r2);
  var out = el('p', 'callout'); panel.appendChild(out);
  function chip(id) { var on = st.open[id], txt = PARTS.filter(function (p) { return p[0] === id; })[0][1]; return '<button class="chip poly' + (on ? ' on' : '') + '" data-id="' + id + '">' + (on ? txt : '？？？') + '</button>'; }
  function upd() {
    sent.innerHTML = '평면도형을 ' + chip('a') + '을 축으로 하여 한 바퀴 돌릴 때 생기는 입체도형을 ' + chip('b') + '라고 해요.<br>이때 축으로 쓴 직선을 ' + chip('c') + ', 회전체에서 옆면을 만드는 선분을 ' + chip('d') + '이라고 해요.';
    Object.keys(kb).forEach(function (k) { kb[k].classList.toggle('sel', k === st.k); });
    bMo.classList.toggle('sel', st.show === 'mo');
    tag.textContent = PROF[st.k].solid;
    out.innerHTML = st.k === 'semi' ? '구는 반원의 <b>호(곡선)</b>가 돌아서 곡면이 생겨요. 옆면을 만드는 <b>선분</b>이 없어요. (회전축은 무수히 많아요!)' : st.k === 'trap' ? '<b>원뿔대</b>: 원뿔을 회전축에 수직인 평면으로 잘랐을 때 생기는 두 입체도형 중 원뿔이 아닌 쪽이에요.' : '보라색 선분(모선)이 한 바퀴 돌면서 <b>옆면</b>을 만들어요.';
  }
  sent.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; st.open[b.dataset.id] = !st.open[b.dataset.id]; upd(); });
  bMo.onclick = function () { st.show = st.show === 'mo' ? '' : 'mo'; upd(); };
  bReset.onclick = function () { st.open = {}; upd(); };
  upd(); S.reset(0.35);
  return {
    frame: function (dt, col) {
      st.a = (st.a + dt * 0.0012) % (2 * Math.PI);
      if (!S.tick(dt)) return;
      var P = PROF[st.k]; render(S.cv, meshOf(st.k, 2 * Math.PI, 0, 64), S.mat, 0, 0.4, 3, col); drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
      if (st.show === 'mo') drawGen(S.cv, P, st.a, P.R, S.mat, 0.4, col, true);
    },
    primary: function () { var nx = PARTS.filter(function (p) { return !st.open[p[0]]; })[0]; if (nx) { st.open[nx[0]] = true; upd(); } }
  };
}

// ---- 신규: 원뿔을 평행하게 자르면 원뿔대 (복습 앱 rotCutFig 이식) ----
function sceneConeCut(main) {
  main.appendChild(el('div', 'scene-head', '<h2>원뿔을 밑면에 평행하게 자르면 — 원뿔대</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), tag = S.add('tag'), stamp = S.add('stamp');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { h: 0.05, cut: false, lift: 0, play: 0 };
  panel.appendChild(el('p', 'lead', '1차시에서 각뿔을 잘라 각뿔대를 만들었듯, <b>원뿔</b>을 밑면에 평행한 평면으로 잘라 볼까요?'));
  var r1 = el('div', 'row', '<span class="lab">자르는 높이</span>'), rng = el('input'); rng.type = 'range'; rng.min = -45; rng.max = 50; rng.value = 5;
  r1.appendChild(rng); panel.appendChild(r1);
  var r2 = el('div', 'row'), bCut = el('button', 'primary', '평행하게 자르기 ✂'), bJoin = el('button', '', '다시 붙이기');
  r2.appendChild(bCut); r2.appendChild(bJoin); panel.appendChild(r2);
  var out = el('div', 'callout'); panel.appendChild(out);

  // 오개념 확인 접이식
  var qDet = el('details', 'qcard');
  qDet.innerHTML = '<summary>✋ 확인 질문: "원뿔대의 두 밑면은 서로 합동이다." 맞나요?</summary><div class="opt-list" style="margin-top:8px"><button type="button" data-a="no">아니요 ✕</button><button type="button" data-a="yes">맞아요 ○</button></div><p class="note" style="margin-top:6px"></p>';
  panel.appendChild(qDet);
  var qNote = qDet.querySelector('.note');
  qDet.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]'); if (!b) return;
    Array.prototype.forEach.call(qDet.querySelectorAll('button[data-a]'), function (x) { x.className = x === b ? (x.dataset.a === 'no' ? 'ok' : 'no') : ''; });
    qNote.innerHTML = b.dataset.a === 'no' ? '<b>정답!</b> 두 밑면은 서로 평행하지만 <b>크기가 달라서 합동이 아니에요</b>.' : '위쪽 원과 아래쪽 원의 크기를 비교해 보세요. 크기가 달라요!';
  });

  function upd() {
    tag.textContent = st.cut ? '아래 조각: 원뿔대' : '원뿔';
    stamp.className = 'stamp' + (st.cut ? ' yes' : '');
    stamp.textContent = st.cut ? '원뿔대 ○' : '';
    bCut.textContent = st.cut ? '위쪽 원뿔 다시 올리기 ✂' : '평행하게 자르기 ✂';
    out.innerHTML = st.cut
      ? '원뿔을 밑면에 <b>평행한 평면</b>으로 자르면 위쪽은 작은 원뿔, 아래쪽은 <b>원뿔대</b>가 돼요.<br>두 밑면은 <b>평행</b>하지만 <b>크기가 달라요(합동 ✕)</b>.'
      : '자르는 높이를 정한 뒤 [평행하게 자르기]를 눌러 보세요.';
  }
  rng.oninput = function () { st.h = rng.value / 100; if (st.cut) { st.cut = false; st.lift = 0; upd(); } };
  bCut.onclick = function () { st.cut = true; st.lift = 0; st.play = performance.now(); anim(stamp, 'pop'); upd(); };
  bJoin.onclick = function () { st.cut = false; st.lift = 0; st.play = 0; upd(); };
  upd(); S.reset(0.35);
  return {
    frame: function (dt, col) {
      if (st.play) { var x = Math.min(1, (performance.now() - st.play) / 1400); st.lift = 0.55 * ease(x); if (x >= 1) st.play = 0; }
      if (!S.tick(dt)) return;
      var P = PROF.tri, h = Math.round(st.h * 100) / 100;
      if (!st.cut) {
        render(S.cv, meshOf('tri', 2 * Math.PI, 0, 64), S.mat, 0, 0.38, 3, col);
        var ctx = S.cv.getContext('2d'), Pj = projOf(S.cv, P.R, S.mat, 0.38), s = P.R * 1.2;
        polyline(ctx, Pj, [[-s, h, -s], [s, h, -s], [s, h, s], [-s, h, s]], true);
        ctx.globalAlpha = 0.2; ctx.fillStyle = col.glass; ctx.fill(); ctx.globalAlpha = 0.7; ctx.lineWidth = 2; ctx.strokeStyle = col.glass; ctx.stroke(); ctx.globalAlpha = 1;
      } else {
        var low = clipBelow(P.pts, h), hi = clipAbove(P.pts, h);
        var Mlow = meshOf('tri', 2 * Math.PI, 0, 64, 'cl' + h, function (i) { return Math.abs(low[i][1] - h) < 1e-9 && Math.abs(low[(i + 1) % low.length][1] - h) < 1e-9; }, low);
        render(S.cv, Mlow, S.mat, 0, 0.36, 3, col);
        // 위쪽 잘린 작은 원뿔을 점선 윤곽으로 들어 올려 표시 (2D 오버레이로 2D·3D 모두 깔끔하게 공존)
        if (hi.length >= 3) {
          var ctx2 = S.cv.getContext('2d'), Pj2 = projOf(S.cv, P.R, S.mat, 0.36), ly = st.lift;
          var rCut = crossAt(P.pts, h)[0];
          if (rCut) {
            var rad = rCut[1], ring = [];
            for (var j = 0; j <= 48; j++) { var a = j * 2 * Math.PI / 48; ring.push([rad * Math.cos(a), h + ly, -rad * Math.sin(a)]); }
            var apex = Pj2([0, 0.95 + ly, 0]), leftP = null, rightP = null;
            ring.forEach(function (pt) { var q = Pj2(pt); if (!leftP || q.x < leftP.x) leftP = q; if (!rightP || q.x > rightP.x) rightP = q; });
            ctx2.save();
            polyline(ctx2, Pj2, ring, true);
            ctx2.fillStyle = 'rgba(28, 126, 214, .18)'; ctx2.fill();
            ctx2.strokeStyle = col.muted; ctx2.lineWidth = 2; ctx2.setLineDash([6, 5]); ctx2.stroke();
            ctx2.beginPath(); ctx2.moveTo(leftP.x, leftP.y); ctx2.lineTo(apex.x, apex.y); ctx2.lineTo(rightP.x, rightP.y); ctx2.stroke();
            ctx2.setLineDash([]); ctx2.restore();
          }
        }
      }
      drawAxis(S.cv, P.R, S.mat, st.cut ? 0.36 : 0.38, col, false);
    },
    primary: function () { if (!st.cut) bCut.onclick(); else bJoin.onclick(); }
  };
}

// ---- 신규: 회전체일까, 아닐까? (나란히 동기 회전 비교 — 복습 앱 rotRapid & 장면 ④ 이식) ----
var ROT_PAIRS = [
  { ok: '원기둥', no: '육각기둥', mkOk: function () { return meshOf('rect', 2 * Math.PI, 0, 64); }, mkNo: function () { return meshOf('rect', 2 * Math.PI, 0, 6, 'hex'); },
    why: '원기둥은 축 둘레로 돌려도 모양이 그대로예요. 육각기둥은 옆면이 평평한 다각형이라 모서리가 왔다 갔다 해요 → <b>다면체(회전체 ✕)</b>' },
  { ok: '원뿔', no: '사각뿔', mkOk: function () { return meshOf('tri', 2 * Math.PI, 0, 64); }, mkNo: function () { return meshOf('tri', 2 * Math.PI, Math.PI / 4, 4, 'pyr4'); },
    why: '원뿔은 직각삼각형을 돌려 만들지만, 사각뿔은 밑면이 사각형·옆면이 삼각형인 다면체예요 → <b>회전체 ✕</b>' },
  { ok: '원뿔대', no: '오각뿔대', mkOk: function () { return meshOf('trap', 2 * Math.PI, 0, 64); }, mkNo: function () { return meshOf('trap', 2 * Math.PI, 0, 5, 'fr5'); },
    why: '원뿔대와 오각뿔대는 위아래 크기가 다른 점이 닮았지만, 오각뿔대는 층이 오각형인 다면체예요 → <b>회전체 ✕</b>' },
  { ok: '구', no: '반원기둥 (함정!)', mkOk: function () { return meshOf('semi', 2 * Math.PI, 0, 64); }, mkNo: function () { return meshOf('rect', Math.PI, 0, 32, 'halfcyl'); },
    why: '<b>굽은 면이 있어도 회전체가 아닐 수 있어요!</b> 반원기둥은 위에서 보면 원이 아니라 반원이에요. 한 바퀴 돌린 입체만 회전체예요.' }
];
function sceneRotOX(main) {
  main.appendChild(el('div', 'scene-head', '<h2>회전체일까, 아닐까? — 나란히 돌려 보며 비교하기</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var D = DualStage3(two);
  var tag1 = D.S1.add('tag'), tag2 = D.S2.add('tag');
  D.S1.add('badge-ox yes', '회전체 ○');
  D.S2.add('badge-ox no', '회전체 ✕');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { pi: 0, rev: false };
  panel.appendChild(el('p', 'lead', '두 입체를 축 둘레로 빙글빙글 돌려 보세요. <b>돌려도 모양이 그대로인 쪽</b>이 회전체예요!'));
  var prow = el('div', 'row'), pBtns = [];
  ROT_PAIRS.forEach(function (p, i) {
    var b = el('button', 'pick mini', p.ok + ' ↔ ' + p.no.replace(' (함정!)', ''));
    b.onclick = function () { st.pi = i; st.rev = false; D.reset(0.36); upd(); };
    prow.appendChild(b); pBtns.push(b);
  });
  panel.appendChild(prow);
  var bRev = el('button', 'primary', '이유 보기');
  var brow = el('div', 'row'); brow.appendChild(bRev); panel.appendChild(brow);
  var out = el('p', 'callout'); panel.appendChild(out);

  function upd() {
    var P = ROT_PAIRS[st.pi];
    pBtns.forEach(function (b, i) { b.classList.toggle('sel', i === st.pi); });
    tag1.textContent = P.ok; tag2.textContent = P.no;
    bRev.textContent = st.rev ? '다음 비교 짝 →' : '이유 보기';
    out.innerHTML = st.rev ? P.why : '왼쪽(○)과 오른쪽(✕)이 돌아갈 때 어떤 차이가 보이나요? 특히 4번(반원기둥) 함정을 주목하세요!';
  }
  bRev.onclick = function () {
    if (!st.rev) st.rev = true;
    else { st.pi = (st.pi + 1) % ROT_PAIRS.length; st.rev = false; D.reset(0.36); }
    upd();
  };
  D.reset(0.36); upd();
  return {
    frame: function (dt, col) {
      if (D.tick(dt)) {
        var P = ROT_PAIRS[st.pi];
        render(D.S1.cv, P.mkOk(), D.S1.mat, 0, 0.4, 3, col); drawAxis(D.S1.cv, 1.15, D.S1.mat, 0.4, col, false);
        render(D.S2.cv, P.mkNo(), D.S2.mat, 0, 0.4, 3, col); drawAxis(D.S2.cv, 1.15, D.S2.mat, 0.4, col, false);
      }
    },
    primary: function () { bRev.onclick(); }
  };
}

// ---- 예측하기: 어떤 회전체가 생길까? ----
var PREDICT = ['trap', 'hole', 'kite', 'quarter', 'cup', 'donut', 'capsule'];
function scenePredict(main) {
  main.appendChild(el('div', 'scene-head', '<h2>어떤 회전체가 생길까? — 예측하고 돌려 보기</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), big = S.add('big'), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: PREDICT[0], th: 0, play: 0, seen: {} };
  panel.appendChild(el('p', 'lead', '평면도형을 고르고 <b>겨냥도를 먼저 그려 본 뒤</b> 돌려 보세요. 축에서 떨어진 도형은 어떻게 될까요?'));
  var r1 = el('div', 'shapes'), kb = {};
  PREDICT.forEach(function (k, i) { var b = el('button', 'pick shp', shapeSVG(PROF[k], 64, 56) + '<span>' + (i + 1) + '</span>'); b.title = PROF[k].shape; b.onclick = function () { st.k = k; st.th = 0; st.play = 0; upd(); }; r1.appendChild(b); kb[k] = b; });
  panel.appendChild(r1);
  var r2 = el('div', 'row'), bPlay = el('button', 'primary', '▶ 돌려 보기'), bNext = el('button', '', '다음 도형 →'); r2.appendChild(bPlay); r2.appendChild(bNext); panel.appendChild(r2);
  var out = el('div', 'callout'); panel.appendChild(out);
  bPlay.onclick = function () { st.th = 0; st.play = performance.now(); };
  bNext.onclick = function () { var i = PREDICT.indexOf(st.k); st.k = PREDICT[(i + 1) % PREDICT.length]; st.th = 0; st.play = 0; upd(); };
  function upd() {
    Object.keys(kb).forEach(function (k) { kb[k].classList.toggle('sel', k === st.k); kb[k].classList.toggle('done', !!st.seen[k]); });
    var P = PROF[st.k], done = st.th >= 2 * Math.PI - 1e-6;
    if (done) st.seen[st.k] = 1;
    tag.textContent = done ? P.solid : P.shape;
    big.innerHTML = '';
    out.innerHTML = done ? '<b>' + P.shape + '</b> → <b>' + P.solid + '</b>' + (P.key === 'hole' || P.key === 'donut' ? '<br>축에서 떨어져 있으면 가운데에 <b>구멍</b>이 생겨요.' : P.key === 'kite' ? '<br>지난 시간의 <b>쌍뿔</b>처럼 점 · 원 · 점, 3층이에요.' : '') : '어떤 입체도형이 생길지 먼저 말해 보세요.';
  }
  upd(); S.reset(0.35); S.spin = false;
  return {
    frame: function (dt, col) {
      if (st.play) { var x = Math.min(1, (performance.now() - st.play) / 2600); st.th = 2 * Math.PI * ease(x); if (x >= 1) { st.play = 0; st.th = 2 * Math.PI; } upd(); }
      if (!S.tick(dt)) return;
      var P = PROF[st.k]; render(S.cv, meshOf(st.k, st.th, 0, 64), S.mat, 0, 0.4, 3, col); drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
      if (st.th < 2 * Math.PI - 1e-6) drawGen(S.cv, P, st.th, P.R, S.mat, 0.4, col, false);
    },
    primary: function () { if (st.th >= 2 * Math.PI - 1e-6) bNext.onclick(); else bPlay.onclick(); }
  };
}

// ---- 거꾸로: 회전체를 보고 돌리기 전 평면도형 찾기 ----
var REVERSE = ['trap', 'cup', 'hole', 'kite', 'quarter', 'capsule'];
function sceneReverse(main) {
  main.appendChild(el('div', 'scene-head', '<h2>거꾸로 생각하기 — 어떤 평면도형을 돌렸을까?</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), big = S.add('big'), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: REVERSE[0], step: 0, t: 1, play: 0 };
  panel.appendChild(el('p', 'lead', '회전체를 보고, 돌리기 전 평면도형을 <b>회전축 오른쪽에</b> 그려 보세요. 그다음 회전축을 품은 평면으로 반을 잘라 확인해요.'));
  var r1 = el('div', 'row'), kb = {};
  REVERSE.forEach(function (k) { var b = el('button', 'pick mini', PROF[k].solid); b.onclick = function () { st.k = k; st.step = 0; upd(); }; r1.appendChild(b); kb[k] = b; });
  panel.appendChild(r1);
  var r2 = el('div', 'row'), bStep = el('button', 'primary', ''); r2.appendChild(bStep); panel.appendChild(r2);
  var pic = el('div', 'shape-pic'); panel.appendChild(pic);
  var out = el('div', 'callout'); panel.appendChild(out);
  var STEPS = ['반으로 잘라 보기', '돌린 평면도형 보기', '처음으로 ↺'];
  bStep.onclick = function () { st.step = (st.step + 1) % 3; if (st.step === 1) { st.t = 0; st.play = performance.now(); } upd(); };
  function upd() {
    Object.keys(kb).forEach(function (k) { kb[k].classList.toggle('sel', k === st.k); });
    var P = PROF[st.k]; bStep.textContent = STEPS[st.step]; tag.textContent = P.solid; big.innerHTML = '';
    pic.innerHTML = st.step === 2 ? shapeSVG(P, 150, 130) + '<span>' + P.shape + '</span>' : '';
    out.innerHTML = st.step === 0 ? '어떤 평면도형을 돌렸을까요?' : st.step === 1 ? '자른 면은 회전축을 사이에 두고 <b>양쪽이 똑같아요</b>. 그중 <b>한쪽</b>이 돌린 평면도형이에요.' : '<b>' + P.shape + '</b>을(를) 돌렸어요. 자른 면의 <b>오른쪽 절반</b>이에요.';
  }
  upd(); S.reset(0.3);
  return {
    frame: function (dt, col) {
      if (st.play) { var x = Math.min(1, (performance.now() - st.play) / 1200); st.t = ease(x); if (x >= 1) st.play = 0; }
      if (!S.tick(dt)) return;
      var P = PROF[st.k], m = S.mat, ax = Math.atan2(-m[2], m[0]);
      var mid = ax + Math.PI / 2, zMid = m[6] * Math.cos(mid) - m[8] * Math.sin(mid), aS = Math.round((zMid > 0 ? ax + Math.PI : ax) * 20) / 20;
      if (st.step === 0) render(S.cv, meshOf(st.k, 2 * Math.PI, 0, 64), S.mat, 0, 0.4, 3, col);
      else {
        render(S.cv, meshOf(st.k, 2 * Math.PI - Math.PI * Math.round(st.t * 40) / 40, aS, 64), S.mat, 0, 0.4, 3, col);
        if (st.step === 2) { var right = Math.cos(aS) * m[0] - Math.sin(aS) * m[2] > 0 ? aS : aS + Math.PI; drawGen(S.cv, P, right, P.R, S.mat, 0.4, col, false); }
      }
      drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
    },
    primary: function () { bStep.onclick(); }
  };
}

// ---- 단면 1: 회전축에 수직인 평면으로 자르기 ----
var CUTS = ['rect', 'tri', 'trap', 'semi', 'hole', 'kite'];
function scenePerp(main) {
  main.appendChild(el('div', 'scene-head', '<h2>회전축에 수직인 평면으로 자르면? — 층마다 원</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), big = S.add('big'), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'tri', h: 0.1, cut: true };
  var r1 = el('div', 'row'), kb = {};
  CUTS.forEach(function (k) { var b = el('button', 'pick mini', PROF[k].solid); b.onclick = function () { st.k = k; upd(); }; r1.appendChild(b); kb[k] = b; });
  panel.appendChild(r1);
  var r2 = el('div', 'row'), rng = el('input'); rng.type = 'range'; rng.min = -100; rng.max = 100; rng.value = 10; r2.appendChild(el('span', 'note', '자르는 높이')); r2.appendChild(rng); panel.appendChild(r2);
  var r3 = el('div', 'row'), bCut = el('button', 'sel', '위쪽 떼어 내기'); r3.appendChild(bCut); panel.appendChild(r3);
  var sec = el('div', 'secbox', '<div class="seclab">자른 면</div><canvas></canvas>'); panel.appendChild(sec);
  var cv2 = sec.querySelector('canvas');
  var out = el('div', 'callout'); panel.appendChild(out);
  rng.oninput = function () { st.h = rng.value / 100 * PROF[st.k].R / 1.04; upd(); };
  bCut.onclick = function () { st.cut = !st.cut; bCut.classList.toggle('sel', st.cut); };
  function upd() {
    Object.keys(kb).forEach(function (k) { kb[k].classList.toggle('sel', k === st.k); });
    var P = PROF[st.k], iv = crossAt(P.pts, st.h), ring = iv.some(function (q) { return q[0] > 1e-6; });
    tag.textContent = P.solid;
    big.innerHTML = iv.length ? '<span class="layer-badge l1">' + (ring ? '가운데가 빈 원' : '원') + '</span>' : '';
    var sizeNote = (st.k === 'rect' || st.k === 'hole')
      ? '어느 높이에서 잘라도 크기가 같은 <b>합동</b>인 원이에요.'
      : '항상 원이지만 <b>자르는 높이에 따라 원의 크기가 달라져요</b> (합동 ✕).';
    out.innerHTML = '회전축에 수직으로 자르면 언제나 <b>원</b>이에요' + (ring ? ' (구멍이 있으면 도넛 원).' : '.') + '<br>' + sizeNote;
  }
  upd(); S.reset(0.42);
  return {
    frame: function (dt, col) {
      if (!S.tick(dt)) return;
      var P = PROF[st.k], h = Math.round(st.h * 100) / 100;
      var cp = clipBelow(P.pts, h), M = st.cut && cp.length >= 3 ? meshOf(st.k, 2 * Math.PI, 0, 64, 'cut' + h, function (i) { return Math.abs(cp[i][1] - h) < 1e-9 && Math.abs(cp[(i + 1) % cp.length][1] - h) < 1e-9; }, cp) : meshOf(st.k, 2 * Math.PI, 0, 64);
      render(S.cv, M, S.mat, 0, 0.4, 3, col); drawAxis(S.cv, P.R, S.mat, 0.4, col, false);
      var ctx = S.cv.getContext('2d'), Pj = projOf(S.cv, P.R, S.mat, 0.4), s = P.R * 1.25, sq = [[-s, h, -s], [s, h, -s], [s, h, s], [-s, h, s]];
      polyline(ctx, Pj, sq, true); ctx.globalAlpha = st.cut ? 0.1 : 0.22; ctx.fillStyle = col.glass; ctx.fill(); ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.strokeStyle = col.glass; ctx.stroke(); ctx.globalAlpha = 1;
      paintSection(cv2, col, 'perp', P, h);
    }
  };
}

// ---- 단면 2: 회전축을 품은 평면으로 자르기 ----
function sceneAxisCut(main) {
  main.appendChild(el('div', 'scene-head', '<h2>회전축을 품은 평면으로 자르면? — 선대칭도형</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), big = S.add('big'), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'trap', phi: 0, showDiam: false };
  var r1 = el('div', 'row'), kb = {};
  CUTS.forEach(function (k) { var b = el('button', 'pick mini', PROF[k].solid); b.onclick = function () { st.k = k; upd(); }; r1.appendChild(b); kb[k] = b; });
  panel.appendChild(r1);
  var r2 = el('div', 'row'), rng = el('input'); rng.type = 'range'; rng.min = 0; rng.max = 180; rng.value = 0; r2.appendChild(el('span', 'note', '자르는 방향')); r2.appendChild(rng);
  var bDiam = el('button', 'pick mini', '밑변 = 지름(2r) 보기'); r2.appendChild(bDiam); panel.appendChild(r2);
  rng.oninput = function () { st.phi = rng.value / 180 * Math.PI; };
  bDiam.onclick = function () { st.showDiam = !st.showDiam; bDiam.classList.toggle('sel', st.showDiam); };
  var sec = el('div', 'secbox', '<div class="seclab">자른 면</div><canvas></canvas>'); panel.appendChild(sec);
  var cv2 = sec.querySelector('canvas');
  var out = el('div', 'callout'); panel.appendChild(out);
  var SECN = { rect: '직사각형', tri: '이등변삼각형', trap: '등변사다리꼴', semi: '원', hole: '직사각형 2개', kite: '마름모' };
  function upd() {
    Object.keys(kb).forEach(function (k) { kb[k].classList.toggle('sel', k === st.k); });
    var P = PROF[st.k]; tag.textContent = P.solid; big.innerHTML = '<span class="layer-badge l3">' + SECN[st.k] + '</span>';
    out.innerHTML = '회전축이 <b>대칭축</b>인 <b>선대칭도형</b>이고, 방향을 바꿔도 모두 <b>합동</b>이에요.' +
      (st.k === 'tri' ? '<br>※ 양쪽 모선이 같으므로 항상 <b>이등변삼각형</b>이에요(정삼각형 ✕). 밑변은 반지름이 아니라 <b>지름(2r)</b>!' : '<br>※ 단면의 가로 길이는 반지름이 아니라 <b>지름(2r)</b>이에요.');
  }
  upd(); S.reset(0.42);
  return {
    frame: function (dt, col) {
      if (!S.tick(dt)) return;
      var P = PROF[st.k], a0 = Math.round(st.phi * 30) / 30, m = S.mat, mid = a0 + Math.PI / 2;
      var aS = m[6] * Math.cos(mid) - m[8] * Math.sin(mid) > 0 ? a0 + Math.PI : a0;
      render(S.cv, meshOf(st.k, Math.PI, aS, 64), S.mat, 0, 0.4, 3, col); drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
      var ctx = S.cv.getContext('2d'), Pj = projOf(S.cv, P.R, S.mat, 0.4), s = P.R * 1.2, c = Math.cos(a0), n = -Math.sin(a0);
      polyline(ctx, Pj, [[-s * c, -s, -s * n], [s * c, -s, s * n], [s * c, s, s * n], [-s * c, s, -s * n]], true);
      ctx.globalAlpha = 0.12; ctx.fillStyle = col.glass; ctx.fill(); ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.strokeStyle = col.glass; ctx.stroke(); ctx.globalAlpha = 1;
      paintSection(cv2, col, 'axis', P, 0, st.showDiam);
    },
    primary: function () { st.phi = (st.phi + Math.PI / 6) % Math.PI; rng.value = Math.round(st.phi * 180 / Math.PI); }
  };
}

// ---- 정리 표 ----
function sceneTable3(main) {
  main.appendChild(el('div', 'scene-head', '<h2>회전체의 단면 정리하기</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), tag = S.add('tag');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var KS = ['rect', 'tri', 'trap', 'semi'], st = { k: 'rect', rev: {} };
  var ROWS = { rect: ['직사각형', '원', '직사각형'], tri: ['직각삼각형', '원', '이등변삼각형'], trap: ['직각사다리꼴', '원', '등변사다리꼴'], semi: ['반원', '원', '원'] };
  var tbl = el('div', 'tabwrap'); panel.appendChild(tbl);
  var row = el('div', 'row'), bAll = el('button', '', '모두 열기 / 가리기'); row.appendChild(bAll); panel.appendChild(row);
  var note = el('p', 'callout', '회전축에 <b>수직</b>으로 자르면 언제나 <b>원</b>, 회전축을 <b>품게</b> 자르면 회전축이 대칭축인 <b>선대칭도형(모두 합동)</b>이에요. 구는 어느 방향으로 잘라도 원이에요.'); note.hidden = true; panel.appendChild(note);
  function draw() {
    var h = '<table class="ctab big"><tr><th>회전체</th><th>돌린 도형</th><th>수직 단면</th><th>축을 품은 단면</th></tr>', all = true;
    KS.forEach(function (k) {
      h += '<tr' + (k === st.k ? ' class="cur"' : '') + '><th class="rowpick" data-sel="' + k + '">' + PROF[k].solid + '</th>' + ROWS[k].map(function (v, i) { var key = k + i, on = st.rev[key]; if (!on) all = false; return '<td data-k="' + key + '" class="' + (on ? 'rev' : 'q') + '">' + (on ? v : '?') + '</td>'; }).join('') + '</tr>';
    });
    tbl.innerHTML = h + '</table>'; note.hidden = !all; tag.textContent = PROF[st.k].solid;
  }
  tbl.addEventListener('click', function (e) { var th = e.target.closest('th[data-sel]'); if (th) { st.k = th.dataset.sel; draw(); return; } var td = e.target.closest('td[data-k]'); if (!td) return; st.rev[td.dataset.k] = st.rev[td.dataset.k] ? 0 : 1; st.k = td.dataset.k.replace(/\d$/, ''); draw(); });
  bAll.onclick = function () { var ks = []; KS.forEach(function (k) { [0, 1, 2].forEach(function (i) { ks.push(k + i); }); }); var on = ks.every(function (x) { return st.rev[x]; }); ks.forEach(function (x) { st.rev[x] = on ? 0 : 1; }); draw(); };
  draw(); S.reset(0.42);
  return {
    frame: function (dt, col) { if (S.tick(dt)) { var P = PROF[st.k]; render(S.cv, meshOf(st.k, 2 * Math.PI, 0, 64), S.mat, 0, 0.4, 3, col); drawAxis(S.cv, P.R, S.mat, 0.4, col, false); } },
    primary: function () { var ks = []; KS.forEach(function (k) { [0, 1, 2].forEach(function (i) { ks.push(k + i); }); }); var k = ks.filter(function (x) { return !st.rev[x]; })[0]; if (k) { st.rev[k] = 1; st.k = k.replace(/\d$/, ''); draw(); } }
  };
}

// ---- 도전 1: 단면 두 개를 보고 회전체 맞히기 ----
var QUIZ = [
  { k: 'hole', opts: ['원기둥', '가운데가 뚫린 원기둥', '원뿔대', '도넛 모양 (원환체)'] },
  { k: 'kite', opts: ['원뿔', '구', '원뿔 두 개를 붙인 모양', '원뿔대'] },
  { k: 'donut', opts: ['구', '가운데가 뚫린 원기둥', '도넛 모양 (원환체)', '원기둥 위에 반구'] },
  { k: 'capsule', opts: ['원기둥 위에 반구', '반구', '원뿔', '컵 모양'] }
];
function sceneQuiz3(main) {
  main.appendChild(el('div', 'scene-head', '<h2>도전: 자른 면 두 개로 회전체 맞히기</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var left = el('div', 'panel quiz-left'); two.appendChild(left);
  left.innerHTML = '<div class="qsec"><div class="seclab">회전축에 수직으로 자른 면</div><canvas></canvas></div><div class="qsec"><div class="seclab">회전축을 품게 자른 면</div><canvas></canvas></div>';
  var cvs = left.querySelectorAll('.qsec canvas');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var solidBox = el('div', 'qsolid'); solidBox.hidden = true;
  var st = { q: 0, pick: -1 };
  var qrow = el('div', 'row'), qb = []; QUIZ.forEach(function (q, i) { var b = el('button', 'pick mini', '문제 ' + (i + 1)); b.onclick = function () { st.q = i; st.pick = -1; upd(); }; qrow.appendChild(b); qb.push(b); }); panel.appendChild(qrow);
  panel.appendChild(el('p', 'lead', '두 단면을 보고 어떤 회전체인지 골라 보세요. 돌린 평면도형도 떠올려 보세요.'));
  var opts = el('div', 'opts'); panel.appendChild(opts);
  var out = el('div', 'callout'); panel.appendChild(out); panel.appendChild(solidBox);
  var S = Stage3(solidBox); S.el.querySelector('.stage-ctrls').hidden = true; S.reset(0.42);
  opts.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (!b) return; st.pick = Number(b.dataset.i); upd(); });
  function upd() {
    qb.forEach(function (b, i) { b.classList.toggle('sel', i === st.q); });
    var Q = QUIZ[st.q], P = PROF[Q.k], right = st.pick >= 0 && Q.opts[st.pick] === P.solid;
    opts.innerHTML = Q.opts.map(function (o, i) { return '<button class="opt' + (st.pick === i ? (right ? ' ok' : ' no') : '') + '" data-i="' + i + '">' + o + '</button>'; }).join('');
    out.innerHTML = st.pick < 0 ? '수직 단면에 <b>구멍</b>이 있나요? 축을 품은 단면은 몇 조각인가요?' : right ? '정답! <b>' + P.shape + '</b>을(를) 돌린 <b>' + P.solid + '</b>이에요.' + shapeSVG(P, 90, 80) : '다시 생각해 보세요. 축을 품은 단면의 <b>한쪽 절반</b>이 돌린 평면도형이에요.';
    solidBox.hidden = !right;
  }
  upd();
  var midH = { hole: 0, kite: 0, donut: 0, capsule: -0.4 };
  return {
    frame: function (dt, col) {
      var Q = QUIZ[st.q], P = PROF[Q.k];
      paintSection(cvs[0], col, 'perp', P, midH[Q.k]); paintSection(cvs[1], col, 'axis', P, 0);
      if (!solidBox.hidden && S.tick(dt)) render(S.cv, meshOf(Q.k, 2 * Math.PI, 0, 64), S.mat, 0, 0.42, 3, col);
    },
    primary: function () { st.q = (st.q + 1) % QUIZ.length; st.pick = -1; upd(); }
  };
}

// ---- 신규 도전 2: 회전체 성질 O / X (복습 앱 rotprop 대표 오개념 4문항) ----
var PROP_OX = [
  { src: ['tb', 'P.220-4 ㄱ'], k: 'rect', mode: 'axis', q: '원기둥을 회전축을 포함하는 평면으로 자른 단면은 <b>직사각형</b>이다.', ans: true,
    why: '○ 맞아요! 직사각형과 그 데칼코마니가 붙은 <b>직사각형</b>이에요.' },
  { src: ['tb', 'P.220-4 ㄴ'], k: 'tri', mode: 'axis', q: '원뿔을 회전축을 포함하는 평면으로 자른 단면은 <b>정삼각형</b>이다.', ans: false,
    why: '✕ 아니에요! 양쪽 모선의 길이만 같으므로 <b>이등변삼각형</b>이에요. 정삼각형일 때도 있지만 늘 그런 건 아니에요.' },
  { src: ['tb', 'P.220-4 ㄷ'], k: 'trap', mode: 'axis', q: '원뿔대를 회전축을 포함하는 평면으로 자른 단면은 <b>평행사변형</b>이다.', ans: false,
    why: '✕ 아니에요! 회전축이 대칭축인 선대칭도형이어야 하니 <b>사다리꼴(등변사다리꼴)</b>이에요.' },
  { src: ['tb', 'P.220-4 ㄹ'], k: 'semi', mode: 'axis', q: '구를 회전축을 포함하는 평면으로 자른 단면은 <b>원</b>이다.', ans: true,
    why: '○ 맞아요! 반원과 그 데칼코마니가 붙어 <b>원</b>이 돼요.' },
  { src: ['tw', 'ㄱ'], k: 'quarter', mode: 'axis', q: '반구를 회전축을 포함하는 평면으로 자른 단면은 <b>반원</b>이다.', ans: true,
    why: '○ 맞아요! 사분원과 그 데칼코마니가 붙어 <b>반원</b>이 돼요.' },
  { src: ['tw', 'ㄴ'], k: 'tri', mode: 'axis', q: '원뿔을 회전축을 포함하는 평면으로 자른 단면은 <b>직각삼각형</b>이다.', ans: false,
    why: '✕ 아니에요! 직각삼각형(돌린 평면도형)과 그 데칼코마니가 붙어 <b>이등변삼각형</b>이 돼요.' },
  { src: ['tw', 'ㄷ'], k: 'trap', mode: 'axis', q: '원뿔대를 회전축을 포함하는 평면으로 자른 단면은 <b>등변사다리꼴</b>이다.', ans: true,
    why: '○ 맞아요! 직각사다리꼴과 그 데칼코마니가 붙어 <b>등변사다리꼴</b>이 돼요.' },
  { src: ['tw', 'ㄹ'], k: 'rect', mode: 'axis', q: '원기둥을 회전축을 포함하는 평면으로 자른 단면은 <b>항상 정사각형</b>이다.', ans: false,
    why: '✕ 아니에요! <b>직사각형</b>이에요. 지름과 높이가 같을 때만 정사각형이 되니 ‘항상’은 틀려요.' },
  { src: ['ch', '더 생각하기'], k: 'tri', mode: 'perp', q: '원뿔을 회전축에 <b>수직</b>인 평면으로 자른 단면들은 모두 크기가 같은 합동이다.', ans: false,
    why: '✕ 아니에요! 자르는 높이에 따라 위쪽일수록 더 작은 원이 나와요. <b>회전축을 포함</b>해 자를 때만 모두 합동이에요.' }
];
function scenePropOX(main) {
  main.appendChild(el('div', 'scene-head', '<h2>회전축을 포함한 단면 O / X — 교과서 P.220-4와 쌍둥이</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), tag = S.add('tag'), stamp = S.add('stamp');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { i: 0, pick: null, rev: false };
  var qrow = el('div', 'row'), qBtns = [];
  PROP_OX.forEach(function (_, i) {
    var b = el('button', 'pick mini', wtag(_.src[0]) + ' ' + _.src[1].replace('P.220-4 ', ''));
    b.onclick = function () { st.i = i; st.pick = null; st.rev = false; S.reset(0.38); upd(); };
    qrow.appendChild(b); qBtns.push(b);
  });
  panel.appendChild(qrow);
  var qbox = el('p', 'qbox'); panel.appendChild(qbox);
  var orow = el('div', 'row'), bO = el('button', 'choose yes', '맞아요 ○'), bX = el('button', 'choose no', '아니에요 ✕');
  orow.appendChild(bO); orow.appendChild(bX); panel.appendChild(orow);
  var arow = el('div', 'row'), bRev = el('button', 'primary', '정답 공개'), bNext = el('button', '', '다음 문제 →');
  arow.appendChild(bRev); arow.appendChild(bNext); panel.appendChild(arow);
  var out = el('p', 'callout'); out.hidden = true; panel.appendChild(out);

  function upd() {
    var Q = PROP_OX[st.i];
    qBtns.forEach(function (b, i) { b.classList.toggle('sel', i === st.i); });
    tag.textContent = PROF[Q.k].solid;
    qbox.innerHTML = wtag(Q.src[0], Q.src[0] === 'tb' ? 'P.220-4' : '') + ' ' + Q.q;
    bO.classList.toggle('sel', st.pick === true);
    bX.classList.toggle('sel', st.pick === false);
    if (st.rev) {
      stamp.className = 'stamp ' + (Q.ans ? 'yes' : 'no');
      stamp.textContent = Q.ans ? '정답: ○' : '정답: ✕';
    } else {
      stamp.className = 'stamp'; stamp.textContent = '';
    }
    bRev.textContent = st.rev ? '정답 가리기' : '정답 공개';
    out.hidden = !st.rev;
    if (st.rev) out.innerHTML = Q.why;
  }
  bO.onclick = function () { st.pick = true; upd(); };
  bX.onclick = function () { st.pick = false; upd(); };
  bRev.onclick = function () { st.rev = !st.rev; if (st.rev) anim(stamp, 'pop'); upd(); };
  bNext.onclick = function () { st.i = (st.i + 1) % PROP_OX.length; st.pick = null; st.rev = false; S.reset(0.38); upd(); };
  upd(); S.reset(0.38);
  return {
    frame: function (dt, col) {
      if (!S.tick(dt)) return;
      var Q = PROP_OX[st.i], P = PROF[Q.k];
      if (Q.mode === 'axis') {
        var m = S.mat, ax = Math.atan2(-m[2], m[0]), mid = ax + Math.PI / 2;
        var aS = m[6] * Math.cos(mid) - m[8] * Math.sin(mid) > 0 ? ax + Math.PI : ax;
        render(S.cv, meshOf(Q.k, Math.PI, Math.round(aS * 20) / 20, 64), S.mat, 0, 0.4, 3, col);
      } else {
        render(S.cv, meshOf(Q.k, 2 * Math.PI, 0, 64), S.mat, 0, 0.4, 3, col);
      }
      drawAxis(S.cv, P.R, S.mat, 0.4, col, false);
      if (Q.mode === 'perp') {
        var ctx = S.cv.getContext('2d'), Pj = projOf(S.cv, P.R, S.mat, 0.4);
        [-0.35, 0.35].forEach(function (hh) {
          var iv = crossAt(P.pts, hh); if (!iv.length) return;
          var rad = iv[0][1], ring = [];
          for (var j = 0; j <= 48; j++) { var a = j * 2 * Math.PI / 48; ring.push([rad * Math.cos(a), hh, -rad * Math.sin(a)]); }
          polyline(ctx, Pj, ring, true); ctx.fillStyle = 'rgba(232, 89, 12, .24)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col.face; ctx.stroke();
        });
      }
    },
    primary: function () { if (!st.rev) bRev.onclick(); else bNext.onclick(); }
  };
}

// ================= 학습지 개정판(목표 1·2·3, 디딤돌 → 교과서 → 쌍둥이)에 맞춘 장면들 =================
var WTAG = { step: '디딤돌', tb: '교과서', tw: '쌍둥이', ch: '도전', ex: '예시·비예시' };
function wtag(kind, extra) { return '<span class="wtag wt-' + kind + '">' + WTAG[kind] + (extra ? ' ' + extra : '') + '</span>'; }
function clearStage(S) {
  if (!fit(S.cv)) return null;
  if (typeof G3 !== 'undefined' && G3 && S.cv._box) G3.hide();
  var ctx = S.cv.getContext('2d'), d = S.cv._d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, S.cv._w, S.cv._h);
  return ctx;
}
// 회전축 기준 시점에서 오른쪽으로 가장 잘 보이는 각
function rightAngle(m) { return Math.atan2(-m[2], m[0]); }
// 3D 고리(원)를 앞쪽은 실선, 뒤쪽은 점선으로
function ringFB(ctx, P, r, y, col, lw) {
  var N = 72, pts = [];
  for (var j = 0; j <= N; j++) { var a = 2 * Math.PI * j / N; pts.push(P([r * Math.cos(a), y, -r * Math.sin(a)])); }
  ctx.save(); ctx.lineWidth = lw || 3; ctx.strokeStyle = col;
  for (var k = 0; k < N; k++) {
    var A = pts[k], B = pts[k + 1];
    ctx.setLineDash((A.z + B.z) / 2 < 0 ? [7, 6] : []);
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
  }
  ctx.restore();
}
function shapeAt(ctx, P, pts, a, fill, stroke, dash, lw) {
  ctx.save(); ctx.lineJoin = 'round';
  polyline(ctx, P, pts.map(function (p) { return at3(p, a); }), true);
  if (fill) { ctx.globalAlpha = 0.28; ctx.fillStyle = fill; ctx.fill(); ctx.globalAlpha = 1; }
  if (dash) ctx.setLineDash(dash);
  ctx.lineWidth = lw || 3.5; ctx.strokeStyle = stroke; ctx.stroke();
  ctx.restore();
}

function sceneGoal3(main) {
  main.appendChild(el('div', 'goal goal3',
    '<div class="goal-lab">학습목표</div>' +
    '<p class="goal-txt sm">구체적인 모형이나 공학 도구를 이용하여<br><b>회전체의 성질</b>을 탐구하고, 이를 설명할 수 있다.</p>' +
    '<div class="goal3-lab">오늘 수업이 끝나면 나는 …</div>' +
    '<ol class="goal3-list">' +
    '<li><span class="gnum">목표 1</span> <b>회전체의 뜻</b>을 알고, <b>회전축과 모선</b>을 찾을 수 있다. <small>→ 1) 2)</small></li>' +
    '<li><span class="gnum">목표 2</span> 평면도형을 1회전 시킨 <b>회전체를 그릴</b> 수 있다. <small>→ 3)</small></li>' +
    '<li><span class="gnum">목표 3</span> 회전체의 <b>성질 두 가지</b>로 단면의 모양을 설명하고, <b>단면의 넓이</b>를 구할 수 있다. <small>→ 4) 5)</small></li>' +
    '</ol>' +
    '<div class="goal3-legend">' + wtag('step') + ' 교과서 문제로 올라가는 계단 ' + wtag('tb') + ' 교과서 문제 ' + wtag('tw') + ' 같은 원리, 모양·수만 바꾼 문제</div>'));
  return {};
}

// ---- 3) 회전체 그리기: STEP 1 → 2 → 3 ----
var DRAW3 = [
  { k: 'tri', t: 'step', lab: '그리는 순서' },
  { k: 'invTri', t: 'tb', lab: 'P.218-1 (1)' },
  { k: 'invTrap', t: 'tb', lab: 'P.218-1 (2)' },
  { k: 'tri', t: 'tw', lab: '(1)' },
  { k: 'trap', t: 'tw', lab: '(2)' },
  { k: 'stair', t: 'tb', lab: 'P.220-3' }
];
function sceneDraw3(main) {
  main.appendChild(el('div', 'scene-head', '<h2>회전체 그리기 — 세 단계로 그려 보기</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), tag = S.add('tag'), big = S.add('big');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { i: 0, step: 0, th: 0, play: 0 };
  panel.appendChild(el('p', 'lead', '디딤돌에서 순서를 익히고, <b>교과서 문제</b>와 <b>쌍둥이 문제</b>에 그대로 써 봐요.'));
  var r1 = el('div', 'row wrapbtns'), pb = [];
  DRAW3.forEach(function (o, i) { var b = el('button', 'pick mini', wtag(o.t) + ' ' + o.lab); b.onclick = function () { st.i = i; st.step = 0; st.th = 0; st.play = 0; S.reset(0.22); S.spin = false; upd(); }; r1.appendChild(b); pb.push(b); });
  panel.appendChild(r1);
  var r2 = el('div', 'row'), sb = [];
  ['STEP 1', 'STEP 2', 'STEP 3', '완성 ▶'].forEach(function (t, i) { var b = el('button', 'pick mini', t); b.onclick = function () { go(i); }; r2.appendChild(b); sb.push(b); });
  panel.appendChild(r2);
  var out = el('div', 'callout'); panel.appendChild(out);
  var TXT = [
    '<b>STEP 1</b> 평면도형과 회전축을 확인해요. 도형의 어느 변이 회전축에 붙어 있나요?',
    '<b>STEP 2</b> 회전축을 대칭축으로 하여 <b>반대쪽에 똑같이</b> 그려요. (데칼코마니)',
    '<b>STEP 3</b> 축에서 떨어진 꼭짓점은 돌면서 <b>원</b>을 그려요. 납작한 타원으로 그리고, 뒤쪽 반은 <b>점선</b>으로!',
    ''
  ];
  function go(s) { st.step = s; if (s === 3) { st.th = 0; st.play = performance.now(); } upd(); }
  function upd() {
    var o = DRAW3[st.i], P = PROF[o.k];
    pb.forEach(function (b, i) { b.classList.toggle('sel', i === st.i); });
    sb.forEach(function (b, i) { b.classList.toggle('sel', i === st.step); });
    tag.innerHTML = wtag(o.t) + ' ' + (st.step === 3 && st.th >= 2 * Math.PI - 1e-6 ? P.solid : P.shape);
    big.innerHTML = '';
    out.innerHTML = st.step < 3 ? TXT[st.step] : '완성! <b>' + P.shape + '</b>을(를) 돌리면 <b>' + P.solid + '</b>이(가) 생겨요. 내가 그린 그림과 비교해 보세요.';
  }
  upd(); S.reset(0.22); S.spin = false;
  return {
    frame: function (dt, col) {
      if (st.play) { var x = Math.min(1, (performance.now() - st.play) / 2400); st.th = 2 * Math.PI * ease(x); if (x >= 1) { st.play = 0; st.th = 2 * Math.PI; upd(); } }
      if (!S.tick(dt)) return;
      var o = DRAW3[st.i], P = PROF[o.k], aR = rightAngle(S.mat), aL = aR + Math.PI;
      if (st.step === 3) {
        render(S.cv, meshOf(o.k, st.th, Math.round(aL * 40) / 40, 64), S.mat, 0, 0.4, 3, col);
        drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
        if (st.th < 2 * Math.PI - 1e-6) drawGen(S.cv, P, aL + st.th, P.R, S.mat, 0.4, col, false);
        return;
      }
      var ctx = clearStage(S); if (!ctx) return;
      drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
      var Pj = projOf(S.cv, P.R, S.mat, 0.4);
      shapeAt(ctx, Pj, P.pts, aL, col.glass, col.glass);
      if (st.step >= 1) shapeAt(ctx, Pj, P.pts, aR, null, col.muted, [8, 6], 2.5);
      if (st.step >= 2) {
        var ys = {};
        P.pts.forEach(function (p) { if (p[0] > 1e-6) { var key = p[1].toFixed(3) + '|' + p[0].toFixed(3); if (!ys[key]) { ys[key] = 1; ringFB(ctx, Pj, p[0], p[1], col.face, 3); } } });
      }
    },
    primary: function () { if (st.step < 3) go(st.step + 1); else { st.i = (st.i + 1) % DRAW3.length; st.step = 0; st.th = 0; S.reset(0.22); S.spin = false; upd(); } }
  };
}

// ---- 4) 예시·비예시: 원기둥을 세 방향으로 자르기 (구와 비교) ----
function sceneThreeCuts(main) {
  main.appendChild(el('div', 'scene-head', '<h2>어떻게 자르면 원이 나올까? — 수직 · 축을 품게 · 비스듬히</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), tag = S.add('tag'), big = S.add('big');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { k: 'rect', al: 0 };
  panel.appendChild(el('p', 'lead', '같은 원기둥을 세 가지로 잘라 봐요. 회전체의 성질은 <b>어떤 조건</b>에서 성립할까요?'));
  var r0 = el('div', 'row'), kb = {};
  [['rect', '원기둥'], ['semi', '구와 비교']].forEach(function (p) { var b = el('button', 'pick mini', p[1]); b.onclick = function () { st.k = p[0]; upd(); }; r0.appendChild(b); kb[p[0]] = b; });
  panel.appendChild(r0);
  var r1 = el('div', 'row'), ab = [];
  [['(A) 회전축에 수직', 0], ['(B) 회전축을 포함', 90], ['(C) 비스듬히', 35]].forEach(function (p, i) { var b = el('button', 'pick mini', p[0]); b.onclick = function () { st.al = p[1]; rng.value = p[1]; upd(); }; r1.appendChild(b); ab.push([b, p[1]]); });
  panel.appendChild(r1);
  var r2 = el('div', 'row'), rng = el('input'); rng.type = 'range'; rng.min = 0; rng.max = 90; rng.value = 0;
  r2.appendChild(el('span', 'note', '기울기')); r2.appendChild(rng); panel.appendChild(r2);
  rng.oninput = function () { st.al = Number(rng.value); upd(); };
  var sec = el('div', 'secbox', '<div class="seclab">자른 면</div><canvas></canvas>'); panel.appendChild(sec);
  var cv2 = sec.querySelector('canvas');
  var out = el('div', 'callout'); panel.appendChild(out);
  function name() {
    if (st.k === 'semi') return '원';
    return st.al === 0 ? '원' : st.al === 90 ? '직사각형' : '원이 아니에요';
  }
  function upd() {
    Object.keys(kb).forEach(function (k) { kb[k].classList.toggle('sel', k === st.k); });
    ab.forEach(function (p) { p[0].classList.toggle('sel', p[1] === st.al); });
    tag.textContent = PROF[st.k].solid + ' · ' + st.al + '°';
    big.innerHTML = '<span class="layer-badge ' + (name() === '원이 아니에요' ? 'l2' : 'l1') + '">' + name() + '</span>';
    out.innerHTML = st.k === 'semi'
      ? '구는 중심을 지나게 자르면 <b>어느 방향으로 잘라도</b> 같은 크기의 원이에요. 원기둥과 견주어 보세요.'
      : st.al === 0 ? '<b>예시</b> · 회전축에 <b>수직</b>으로 자르면 단면의 경계는 <b>원</b> (성질 1).'
      : st.al === 90 ? '<b>예시</b> · 회전축을 <b>포함</b>하게 자르면 회전축이 대칭축인 <b>선대칭도형</b> (성질 2).'
      : '<b>비예시</b> · 비스듬히 자르면 길쭉한 모양이 나와 <b>원이 아니에요</b>. 성질은 ‘수직’, ‘포함’일 때만 성립해요!';
  }
  // 자른 면의 경계: 평면 좌표 (u, v). 평면은 원점을 지나고 u = (cosα, sinα, 0), v = (0, 0, 1)
  function loop(al) {
    var c = Math.cos(al), s = Math.sin(al), pts = [], N = 60;
    if (st.k === 'semi') { var R = 1.05; for (var j = 0; j <= N; j++) { var t = 2 * Math.PI * j / N; pts.push([R * Math.cos(t), R * Math.sin(t)]); } return pts; }
    var r = 0.9, H = 0.95, um = Math.min(c > 1e-6 ? r / c : 1e9, s > 1e-6 ? H / s : 1e9);
    for (var k = 0; k <= N; k++) { var u = -um + 2 * um * k / N; pts.push([u, Math.sqrt(Math.max(0, r * r - u * u * c * c))]); }
    for (var k2 = N; k2 >= 0; k2--) { var u2 = -um + 2 * um * k2 / N; pts.push([u2, -Math.sqrt(Math.max(0, r * r - u2 * u2 * c * c))]); }
    return pts;
  }
  upd(); S.reset(0.42);
  return {
    frame: function (dt, col) {
      if (!S.tick(dt)) return;
      var P = PROF[st.k], al = st.al * Math.PI / 180, c = Math.cos(al), s = Math.sin(al);
      render(S.cv, meshOf(st.k, 2 * Math.PI, 0, 64), S.mat, 0, 0.4, 3, col); drawAxis(S.cv, P.R, S.mat, 0.4, col, false);
      var ctx = S.cv.getContext('2d'), Pj = projOf(S.cv, P.R, S.mat, 0.4), q = P.R * 1.3;
      function w(u, v) { return [u * c, u * s, v]; }
      polyline(ctx, Pj, [w(-q, -q), w(q, -q), w(q, q), w(-q, q)], true);
      ctx.globalAlpha = 0.16; ctx.fillStyle = col.glass; ctx.fill(); ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.strokeStyle = col.glass; ctx.stroke(); ctx.globalAlpha = 1;
      var L = loop(al);
      polyline(ctx, Pj, L.map(function (p) { return w(p[0], p[1]); }), true);
      ctx.fillStyle = 'rgba(232, 89, 12, .45)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col.face; ctx.stroke();
      if (!fit(cv2)) return;
      var c2 = cv2.getContext('2d'), d = cv2._d, W = cv2._w, H = cv2._h; c2.setTransform(d, 0, 0, d, 0, 0); c2.clearRect(0, 0, W, H);
      var sc = Math.min(W, H) * 0.42 / 1.35;
      c2.beginPath(); L.forEach(function (p, i) { var x = W / 2 + p[0] * sc, y = H / 2 - p[1] * sc; i ? c2.lineTo(x, y) : c2.moveTo(x, y); }); c2.closePath();
      c2.fillStyle = 'rgba(232, 89, 12, .3)'; c2.fill(); c2.lineWidth = 3; c2.strokeStyle = col.face; c2.stroke();
    },
    primary: function () { var seq = [0, 90, 35], i = seq.indexOf(st.al); st.al = seq[(i + 1) % 3]; rng.value = st.al; upd(); }
  };
}

// ---- 4) 구를 자르기: 어느 방향이든 원, 중심을 지날 때 가장 큼 (교과서 P.219 생각 나아가기) ----
function sceneSphere3(main) {
  main.appendChild(el('div', 'scene-head', '<h2>구는 어떻게 잘라도 원? — 가장 큰 단면 찾기</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), tag = S.add('tag'), big = S.add('big');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { d: 0.55, al: 0 };
  var R = 1.05;
  panel.appendChild(el('p', 'lead', '자르는 <b>방향</b>과 <b>위치</b>를 바꿔 보세요. 단면의 경계는 언제나 무슨 모양인가요? 넓이가 가장 크려면?'));
  var r1 = el('div', 'row'), rA = el('input'); rA.type = 'range'; rA.min = 0; rA.max = 90; rA.value = 0; r1.appendChild(el('span', 'note', '방향')); r1.appendChild(rA); panel.appendChild(r1);
  var r2 = el('div', 'row'), rD = el('input'); rD.type = 'range'; rD.min = 0; rD.max = 95; rD.value = 52; r2.appendChild(el('span', 'note', '중심에서 떨어진 거리')); r2.appendChild(rD); panel.appendChild(r2);
  var r3 = el('div', 'row'), bC = el('button', 'pick mini', '중심을 지나게'); r3.appendChild(bC); panel.appendChild(r3);
  var sec = el('div', 'secbox', '<div class="seclab">자른 면 (같은 크기로 보기)</div><canvas></canvas>'); panel.appendChild(sec);
  var cv2 = sec.querySelector('canvas');
  var out = el('div', 'callout'); panel.appendChild(out);
  rA.oninput = function () { st.al = Number(rA.value) * Math.PI / 180; upd(); };
  rD.oninput = function () { st.d = Number(rD.value) / 100 * R; upd(); };
  bC.onclick = function () { st.d = 0; rD.value = 0; upd(); };
  function rho() { return Math.sqrt(Math.max(0, R * R - st.d * st.d)); }
  function upd() {
    var pct = Math.round(rho() / R * 100);
    tag.textContent = '구'; big.innerHTML = '<span class="layer-badge l1">원</span>';
    bC.classList.toggle('sel', st.d === 0);
    out.innerHTML = st.d === 0 ? '<b>구의 중심</b>을 지나게 자르면 단면이 가장 커요. 이 원의 반지름은 <b>구의 반지름</b>과 같아요.' : '방향을 바꿔도 단면의 경계는 언제나 <b>원</b>. 중심에서 멀어질수록 원이 작아져요. (지금 반지름은 구의 반지름의 ' + pct + '%)';
  }
  upd(); S.reset(0.4);
  return {
    frame: function (dt, col) {
      if (!S.tick(dt)) return;
      var c = Math.cos(st.al), s = Math.sin(st.al), n = [-s, c, 0], u = [c, s, 0], v = [0, 0, 1], o = [n[0] * st.d, n[1] * st.d, 0], rr = rho();
      render(S.cv, meshOf('semi', 2 * Math.PI, 0, 64), S.mat, 0, 0.4, 3, col);
      var ctx = S.cv.getContext('2d'), Pj = projOf(S.cv, R * 1.04, S.mat, 0.4), q = R * 1.3;
      function w(a, b) { return [o[0] + a * u[0] + b * v[0], o[1] + a * u[1] + b * v[1], o[2] + a * u[2] + b * v[2]]; }
      polyline(ctx, Pj, [w(-q, -q), w(q, -q), w(q, q), w(-q, q)], true);
      ctx.globalAlpha = 0.16; ctx.fillStyle = col.glass; ctx.fill(); ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.strokeStyle = col.glass; ctx.stroke(); ctx.globalAlpha = 1;
      var ring = []; for (var j = 0; j <= 60; j++) { var t = 2 * Math.PI * j / 60; ring.push(w(rr * Math.cos(t), rr * Math.sin(t))); }
      polyline(ctx, Pj, ring, true); ctx.fillStyle = 'rgba(232, 89, 12, .45)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col.face; ctx.stroke();
      var O = Pj([0, 0, 0]); ctx.beginPath(); ctx.arc(O.x, O.y, 4, 0, 2 * Math.PI); ctx.fillStyle = col.bad; ctx.fill();
      if (!fit(cv2)) return;
      var c2 = cv2.getContext('2d'), d = cv2._d, W = cv2._w, H = cv2._h; c2.setTransform(d, 0, 0, d, 0, 0); c2.clearRect(0, 0, W, H);
      var sc = Math.min(W, H) * 0.44 / R;
      c2.setLineDash([6, 5]); c2.lineWidth = 2; c2.strokeStyle = col.muted; c2.beginPath(); c2.arc(W / 2, H / 2, R * sc, 0, 2 * Math.PI); c2.stroke(); c2.setLineDash([]);
      c2.beginPath(); c2.arc(W / 2, H / 2, Math.max(1, rr * sc), 0, 2 * Math.PI); c2.fillStyle = 'rgba(232, 89, 12, .3)'; c2.fill(); c2.lineWidth = 3; c2.strokeStyle = col.face; c2.stroke();
      c2.font = '14px ' + css('--display'); c2.fillStyle = col.muted; c2.textAlign = 'left'; c2.fillText('점선: 가장 큰 단면', 8, H - 10);
    },
    primary: function () { bC.onclick(); }
  };
}

// ---- 5) 단면의 넓이: 디딤돌 → 교과서 P.220-5 → 쌍둥이 → 도전 ----
var AREA3 = [
  { id: 'r', t: 'step', lab: '(1) 직사각형', kind: 'rect', L: 0, Rr: 3, h: 5 },
  { id: 't', t: 'step', lab: '(2) 직각삼각형', kind: 'tri', L: 0, Rr: 6, h: 8 },
  { id: 'tb', t: 'tb', lab: 'P.220-5', kind: 'tri', L: 2, Rr: 6, h: 8 },
  { id: 'tw', t: 'tw', lab: '', kind: 'tri', L: 4, Rr: 5, h: 6 },
  { id: 'ch', t: 'ch', lab: '떨어진 직사각형', kind: 'hole', a: 2, w: 3, h: 5 }
];
AREA3.forEach(function (A) {
  var M = A.kind === 'hole' ? A.a + A.w : Math.max(A.L, A.Rr), s = 1.85 / Math.max(A.h, M * 1.1);
  function sc(p) { return [p[0] * s, (p[1] - A.h / 2) * s]; }
  A.fig = (A.kind === 'rect' ? [[0, 0], [A.Rr, 0], [A.Rr, A.h], [0, A.h]] : A.kind === 'tri' ? [[-A.L, 0], [A.Rr, 0], [0, A.h]] : [[A.a, 0], [A.a + A.w, 0], [A.a + A.w, A.h], [A.a, A.h]]);
  var prof = A.kind === 'rect' ? A.fig : A.kind === 'tri' ? [[0, 0], [M, 0], [0, A.h]] : A.fig;
  A.M = M; A.s = s; A.figS = A.fig.map(sc);
  var key = 'area_' + A.id;
  PROF[key] = { shape: '평면도형', solid: A.kind === 'rect' ? '원기둥' : A.kind === 'tri' ? '원뿔' : '가운데가 뚫린 원기둥', pts: prof.map(sc), mo: [1] };
  var RR = 0; PROF[key].pts.forEach(function (p) { RR = Math.max(RR, Math.hypot(p[0], p[1])); }); PROF[key].R = RR * 1.04; PROF[key].key = key; A.key = key;
});
function sceneArea3(main) {
  main.appendChild(el('div', 'scene-head', '<h2>단면의 넓이 — 처음 도형 + 데칼코마니</h2>'));
  var two = el('div', 'two'); main.appendChild(two);
  var S = Stage3(two), tag = S.add('tag'), big = S.add('big');
  var panel = el('div', 'panel'); two.appendChild(panel);
  var st = { i: 0, step: 0, th: 0, play: 0 };
  var r1 = el('div', 'row wrapbtns'), pb = [];
  AREA3.forEach(function (A, i) { var b = el('button', 'pick mini', wtag(A.t) + (A.lab ? ' ' + A.lab : '')); b.onclick = function () { st.i = i; st.step = 0; st.th = 0; st.play = 0; upd(); }; r1.appendChild(b); pb.push(b); });
  panel.appendChild(r1);
  var q = el('p', 'qbox'); panel.appendChild(q);
  var sec = el('div', 'secbox', '<div class="seclab">평면도형과 회전축</div><canvas></canvas>'); panel.appendChild(sec);
  var cv2 = sec.querySelector('canvas');
  var r2 = el('div', 'row'), bStep = el('button', 'primary', ''); r2.appendChild(bStep); panel.appendChild(r2);
  var out = el('div', 'callout'); panel.appendChild(out);
  var BTN = ['① 한 바퀴 돌리기', '② 축을 포함하게 자르기', '③ 넓이 구하기', '처음으로 ↺'];
  bStep.onclick = function () { st.step = (st.step + 1) % 4; if (st.step === 1) { st.th = 0; st.play = performance.now(); } if (st.step === 0) st.th = 0; upd(); };
  function Q(A) {
    if (A.kind === 'rect') return '가로 3 cm, 세로 5 cm인 직사각형을 직선 <i>l</i>을 회전축으로 하여 1회전 시킨 회전체를 회전축을 포함하는 평면으로 자른 단면의 넓이는?';
    if (A.kind === 'tri') return '밑변 ' + (A.L + A.Rr) + ' cm' + (A.L ? '(왼쪽 ' + A.L + ' cm, 오른쪽 ' + A.Rr + ' cm)' : '') + ', 높이 ' + A.h + ' cm인 ' + (A.L ? '' : '직각') + '삼각형을 직선 <i>l</i>을 회전축으로 하여 1회전 시킨 회전체를 회전축을 포함하는 평면으로 자른 단면의 넓이는?';
    return '직선 <i>l</i>에서 2 cm 떨어진 가로 3 cm, 세로 5 cm인 직사각형을 1회전 시킨 입체를 (1) 회전축에 수직인 평면, (2) 회전축을 포함하는 평면으로 자른 단면의 넓이는?';
  }
  function A_(A) {
    if (A.kind === 'rect') return '단면은 가로 3 + 3 = <b>6 cm</b>, 세로 5 cm인 직사각형 → 넓이 = 6 × 5 = <b>30 cm²</b>';
    if (A.kind === 'tri') { var b = 2 * A.M, ar = b * A.h / 2; return (A.L ? '바깥을 감싸는 쪽은 <b>' + A.M + ' cm</b> (왼쪽 ' + A.L + ' cm 부분은 안쪽에 덮여요) → 밑면의 반지름 ' + A.M + ' cm<br>' : '') + '단면은 밑변 ' + A.M + ' + ' + A.M + ' = <b>' + b + ' cm</b>, 높이 ' + A.h + ' cm인 이등변삼각형 → 넓이 = ' + b + ' × ' + A.h + ' ÷ 2 = <b>' + ar + ' cm²</b>' + (A.L ? '<br>※ 밑변 ' + (A.L + A.Rr) + ' cm를 그대로 쓰면 안 돼요!' : ''); }
    return '(1) 도넛 모양: π × 5² − π × 2² = <b>21π cm²</b><br>(2) 합동인 직사각형 2개: (3 × 5) × 2 = <b>30 cm²</b>';
  }
  function upd() {
    var A = AREA3[st.i];
    pb.forEach(function (b, i) { b.classList.toggle('sel', i === st.i); });
    q.innerHTML = Q(A); bStep.textContent = BTN[st.step];
    tag.innerHTML = wtag(A.t) + ' ' + (st.step === 0 ? '평면도형' : PROF[A.key].solid);
    big.innerHTML = '';
    out.innerHTML = st.step === 0 ? '돌리기 전에 어떤 회전체가 생길지, 단면이 어떤 모양일지 먼저 말해 보세요.'
      : st.step === 1 ? (A.kind === 'tri' && A.L ? '왼쪽 ' + A.L + ' cm 부분과 오른쪽 ' + A.Rr + ' cm 부분을 각각 돌리면 <b>어느 쪽이 바깥을 감쌀까요?</b>' : '어떤 회전체가 생겼나요?')
      : st.step === 2 ? '성질 2: 축을 포함한 단면 = <b>처음 도형 + 회전축 반대쪽 데칼코마니</b>'
      : A_(A);
  }
  function drawFig(col) {
    if (!fit(cv2)) return;
    var A = AREA3[st.i], c = cv2.getContext('2d'), d = cv2._d, W = cv2._w, H = cv2._h; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    var span = 2 * A.M, sc = Math.min((W - 40) / (span * 1.15), (H - 70) / (A.h * 1.12)), ox = W / 2, oy = H / 2 + A.h * sc / 2 - 16;
    function X(x) { return ox + x * sc; } function Y(y) { return oy - y * sc; }
    function poly(pts, fill, stroke, dash, lw) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1])); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } c.setLineDash(dash || []); c.lineWidth = lw || 3; c.strokeStyle = stroke; c.stroke(); c.setLineDash([]); }
    c.setLineDash([10, 5, 2, 5]); c.lineWidth = 2.5; c.strokeStyle = col.bad; c.beginPath(); c.moveTo(X(0), Y(-0.08 * A.h)); c.lineTo(X(0), Y(A.h * 1.08)); c.stroke(); c.setLineDash([]);
    c.font = 'italic 700 16px serif'; c.fillStyle = col.bad; c.textAlign = 'center'; c.fillText('l', X(0), Y(A.h * 1.08) - 4);
    var mir = A.fig.map(function (p) { return [-p[0], p[1]]; });
    if (st.step >= 2) {
      var sect = A.kind === 'tri' ? [[-A.M, 0], [A.M, 0], [0, A.h]] : null;
      if (sect) poly(sect, 'rgba(232, 89, 12, .3)', col.face, null, 3.5);
      else { poly(A.fig, 'rgba(232, 89, 12, .3)', col.face, null, 3.5); poly(mir, 'rgba(232, 89, 12, .3)', col.face, null, 3.5); }
    } else {
      poly(A.fig, 'rgba(28, 126, 214, .22)', col.glass);
      if (st.step === 1) poly(mir, null, col.muted, [7, 5], 2.5);
    }
    c.font = '700 14px ' + css('--display'); c.fillStyle = col.fg; c.textAlign = 'center'; c.textBaseline = 'top';
    function lab(x0, x1, y, t) { c.strokeStyle = col.muted; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(x0), Y(0) + 8); c.lineTo(X(x1), Y(0) + 8); c.stroke(); c.fillText(t, (X(x0) + X(x1)) / 2, Y(0) + 11); }
    if (A.kind === 'rect') { lab(0, A.Rr, 0, A.Rr + ' cm'); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(A.h + ' cm', X(A.Rr) + 6, Y(A.h / 2)); }
    else if (A.kind === 'tri') { if (A.L) lab(-A.L, 0, 0, A.L + ' cm'); lab(0, A.Rr, 0, A.Rr + ' cm'); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(A.h + ' cm', X(0) + 6, Y(A.h * 0.42)); }
    else { lab(0, A.a, 0, A.a + ' cm'); lab(A.a, A.a + A.w, 0, A.w + ' cm'); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(A.h + ' cm', X(A.a + A.w) + 6, Y(A.h / 2)); }
    if (st.step >= 3 && A.kind !== 'hole') { c.textBaseline = 'top'; c.textAlign = 'center'; c.fillStyle = col.face; c.fillText((A.kind === 'rect' ? '가로 ' : '밑변 ') + 2 * A.M + ' cm', X(0), Y(0) + 29); }
  }
  upd(); S.reset(0.3); S.spin = false;
  return {
    frame: function (dt, col) {
      drawFig(col);
      if (st.play) { var x = Math.min(1, (performance.now() - st.play) / 2400); st.th = 2 * Math.PI * ease(x); if (x >= 1) { st.play = 0; st.th = 2 * Math.PI; } }
      if (!S.tick(dt)) return;
      var A = AREA3[st.i], P = PROF[A.key], m = S.mat, aR = rightAngle(m);
      if (st.step === 0) {
        var ctx = clearStage(S); if (!ctx) return;
        drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
        shapeAt(ctx, projOf(S.cv, P.R, S.mat, 0.4), A.figS, aR, col.glass, col.glass);
        return;
      }
      if (st.step === 1) {
        render(S.cv, meshOf(A.key, st.th, Math.round(aR * 40) / 40, 64), S.mat, 0, 0.4, 3, col);
        drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
        if (st.th < 2 * Math.PI - 1e-6) shapeAt(S.cv.getContext('2d'), projOf(S.cv, P.R, S.mat, 0.4), A.figS, aR + st.th, col.glass, col.glass);
        return;
      }
      var mid = aR + Math.PI / 2, aS = m[6] * Math.cos(mid) - m[8] * Math.sin(mid) > 0 ? aR + Math.PI : aR;
      render(S.cv, meshOf(A.key, Math.PI, Math.round(aS * 20) / 20, 64), S.mat, 0, 0.4, 3, col);
      drawAxis(S.cv, P.R, S.mat, 0.4, col, true);
    },
    primary: function () { bStep.onclick(); }
  };
}

// ---- 6) 마무리: 목표별 확인 문제와 자기 점검 ----
var WRAP3 = [
  { g: '목표 1', what: '회전체의 뜻 · 회전축 · 모선', q: '원기둥과 원뿔에는 모선이 있는데, 구에는 왜 모선이 없을까?', a: '구의 옆면은 반원의 <b>호(곡선)</b>가 돌아서 생겨요. 옆면을 만드는 <b>선분</b>이 없으니 모선이 없어요.' },
  { g: '목표 2', what: '회전체 그리기', q: '계단 모양 도형(교과서 P.220-3)을 직선 <i>l</i>을 회전축으로 하여 1회전 시키면 어떤 회전체가 될까?', a: '축에서 떨어진 거리가 다른 두 부분이 각각 원기둥이 돼요 → <b>아래가 넓은 원기둥 위에 좁은 원기둥을 얹은 2단 원기둥</b>' },
  { g: '목표 3', what: '단면의 모양과 넓이', q: '(쌍둥이) 밑변 9 cm(왼쪽 4 cm, 오른쪽 5 cm), 높이 6 cm인 삼각형을 돌린 회전체를 축을 포함하게 자른 단면의 넓이는?', a: '바깥을 감싸는 5 cm가 반지름 → 밑변 10 cm, 높이 6 cm인 이등변삼각형 → <b>30 cm²</b>' }
];
function sceneWrap3(main) {
  main.appendChild(el('div', 'scene-head', '<h2>마무리 — 오늘의 목표, 이루었나요?</h2>'));
  var box = el('div', 'wrap3'); main.appendChild(box);
  var st = { open: {}, self: {}, sum: {} };
  function draw() {
    var h = WRAP3.map(function (w, i) {
      return '<div class="wrap3-card"><div class="wrap3-top"><span class="gnum">' + w.g + '</span> <b>' + w.what + '</b><span class="self">' +
        ['○', '△', '✕'].map(function (m) { return '<button class="pick mini' + (st.self[i] === m ? ' sel' : '') + '" data-self="' + i + '" data-m="' + m + '">' + m + '</button>'; }).join('') + '</span></div>' +
        '<p class="qbox">' + w.q + '</p><button class="pick mini" data-open="' + i + '">' + (st.open[i] ? '답 가리기' : '답 보기') + '</button>' + (st.open[i] ? '<p class="callout">' + w.a + '</p>' : '') + '</div>';
    }).join('');
    function chip(id, t) { return '<button class="chip poly' + (st.sum[id] ? ' on' : '') + '" data-sum="' + id + '">' + (st.sum[id] ? t : '？？？') + '</button>'; }
    h += '<div class="wrap3-sum">한 줄 정리 : 회전체를 회전축에 <b>수직</b>으로 자르면 ' + chip('a', '원') + ', 회전축을 <b>포함</b>하게 자르면 ' + chip('b', '선대칭도형') + '이 나온다.</div>';
    h += '<p class="note">△, ✕인 목표는 그 목표의 ' + wtag('step') + ' 문제를 다시 풀고 ' + wtag('tw') + ' 문제에 도전해 보세요.</p>';
    box.innerHTML = h;
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.open !== undefined) st.open[b.dataset.open] = !st.open[b.dataset.open];
    else if (b.dataset.self !== undefined) st.self[b.dataset.self] = st.self[b.dataset.self] === b.dataset.m ? null : b.dataset.m;
    else if (b.dataset.sum) st.sum[b.dataset.sum] = !st.sum[b.dataset.sum];
    draw();
  });
  draw();
  return { primary: function () { for (var i = 0; i < WRAP3.length; i++) if (!st.open[i]) { st.open[i] = true; draw(); return; } if (!st.sum.a) st.sum.a = 1; else st.sum.b = 1; draw(); } };
}

// ================= 장면 순서 =================
var SECS = ['도입 · 1) 떠올려봅시다', '2) 주요개념 1', '3) 연습문제 1', '4) 주요개념 2', '5) 단면의 넓이 · 점검'];
// 학습지 「Ⅶ-02. 회전체」 4쪽판(목표 1·2·3, 디딤돌 → 교과서 → 쌍둥이) 순서와 맞춤.
// 학습지에서 빠진 장면(예측하기 · 거꾸로 · 단면으로 맞히기)은 함수로 남겨 두었어요. 쓰려면 아래 목록에 다시 넣으면 돼요:
//   { sec: 2, title: '어떤 회전체가 생길까?', mount: scenePredict }, { sec: 2, title: '거꾸로 반쪽 평면도형 찾기', mount: sceneReverse },
//   { sec: 4, title: '도전: 단면으로 맞히기', mount: sceneQuiz3 }
var SCENES = [
  { sec: 0, title: '표지', mount: sceneCover3 },
  { sec: 0, title: '도입: 도자기 이름 퀴즈 (4종)', mount: scenePotteryQuiz3, ws: '1) ①' },
  { sec: 0, title: '학습목표 · 오늘의 목표', mount: sceneGoal3, ws: '오늘의 목표 1 · 2 · 3' },
  { sec: 0, title: '옆면을 늘리면? (다면체 → 회전체)', mount: sceneMoreSides, ws: '1) ①' },
  { sec: 0, title: '다면체 vs 회전체 구별하기', mount: sceneRotOX, ws: '1) ② 교과서 P.220-2' },
  { sec: 1, title: '돌려서 만들기 (원기둥·원뿔·원뿔대·구)', mount: sceneSpin, ws: '2) ③ · 3) ① 디딤돌' },
  { sec: 1, title: '회전체의 뜻 · 회전축 · 모선', mount: sceneDefine3, ws: '2) ③ 용어 · 표' },
  { sec: 1, title: '원뿔을 잘라 원뿔대 만들기', mount: sceneConeCut, ws: '2) ③' },
  { sec: 2, title: '회전체 그리기 (디딤돌 → 교과서 → 쌍둥이)', mount: sceneDraw3, ws: '3) ② P.218-1 · ③ 쌍둥이 · ④ P.220-3' },
  { sec: 3, title: '어떻게 자르면 원이 나올까?', mount: sceneThreeCuts, ws: '4) ① 전자칠판 자르기' },
  { sec: 3, title: '회전축에 수직으로 자르기 (가로 = 원)', mount: scenePerp, ws: '4) ① 성질 1' },
  { sec: 3, title: '회전축을 품게 자르기 (세로 = 데칼코마니)', mount: sceneAxisCut, ws: '4) ① 성질 2' },
  { sec: 3, title: '단면 정리 표', mount: sceneTable3, ws: '4) ② 디딤돌 (원뿔대 = P.219-3)' },
  { sec: 3, title: '단면 O / X (교과서 · 쌍둥이)', mount: scenePropOX, ws: '4) ③ P.220-4 · ④ 쌍둥이' },
  { sec: 3, title: '구는 어떻게 잘라도 원?', mount: sceneSphere3, ws: '4) ⑤ P.219 생각 나아가기' },
  { sec: 4, title: '단면의 넓이 (디딤돌 → 교과서 → 쌍둥이 → 도전)', mount: sceneArea3, ws: '5) ① ~ ④' },
  { sec: 4, title: '마무리: 오늘의 목표 점검', mount: sceneWrap3, ws: '스스로 점검' }
];
startLesson(SECS, SCENES);
