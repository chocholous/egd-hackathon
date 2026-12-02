// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../krovak.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Převod S-JTSK (EPSG:5514, Křovák East North) ↔ WGS84 bez serveru.
// Křovákovo zobrazení na Besselově elipsoidu + 7prvková Helmertova transformace (parametry EPSG:5514 towgs84),
// = transformace EPSG:1623 (ČÚZK, ~1 m); ověřeno proti GeometryServeru s transformation=1623 na 0,0 m. Jeho výchozí
// transformace (NGA, EPSG:15965) se liší o 2–14 m. Totéž v Pythonu: krovak.py.
const D2R = Math.PI / 180;
const BES = { a: 6377397.155, f: 1 / 299.1528128 }, WGS = { a: 6378137, f: 1 / 298.257223563 };
const TOWGS = [570.8, 85.7, 462.8, 4.998, 1.587, 5.261, 3.56];   // dx, dy, dz (m), rx, ry, rz (″), ppm
const K = (() => {
  const e2 = BES.f * (2 - BES.f), e = Math.sqrt(e2), fi0 = 49.5 * D2R, a = BES.a;
  const alfa = Math.sqrt(1 + (e2 * Math.cos(fi0) ** 4) / (1 - e2)), uq = (59 + 42 / 60 + 42.69689 / 3600) * D2R, u0 = Math.asin(Math.sin(fi0) / alfa);
  const g = ((1 + e * Math.sin(fi0)) / (1 - e * Math.sin(fi0))) ** (alfa * e / 2);
  const k = Math.tan(u0 / 2 + Math.PI / 4) / Math.tan(fi0 / 2 + Math.PI / 4) ** alfa * g;
  const k1 = 0.9999, n0 = a * Math.sqrt(1 - e2) / (1 - e2 * Math.sin(fi0) ** 2), s0 = 78.5 * D2R, n = Math.sin(s0);
  const ro0 = k1 * n0 / Math.tan(s0), ad = Math.PI / 2 - uq, lam0 = (24 + 50 / 60) * D2R;   // 42°30′ od Ferra = 24°50′ Greenwich
  return { e, alfa, k, n, ro0, s0, ad, lam0 };
})();

function toCart(lat, lon, h, el) {
  const e2 = el.f * (2 - el.f), N = el.a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2);
  return [(N + h) * Math.cos(lat) * Math.cos(lon), (N + h) * Math.cos(lat) * Math.sin(lon), (N * (1 - e2) + h) * Math.sin(lat)];
}
function fromCart([x, y, z], el) {
  const e2 = el.f * (2 - el.f), p = Math.hypot(x, y), lon = Math.atan2(y, x);
  let lat = Math.atan2(z, p * (1 - e2));
  for (let i = 0; i < 6; i++) { const N = el.a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2); lat = Math.atan2(z + e2 * N * Math.sin(lat), p); }
  return [lat, lon];
}
function helmert([x, y, z], sign) {
  const [dx, dy, dz, rx, ry, rz, s] = TOWGS.map((v, i) => (i < 3 ? v : i < 6 ? (v / 3600) * D2R : v * 1e-6).valueOf() * sign);
  const m = 1 + s;   // konvence „position vector“ (EPSG 1623), malé úhly
  return [dx + m * (x - rz * y + ry * z), dy + m * (rz * x + y - rx * z), dz + m * (-ry * x + rx * y + z)];
}
// S-JTSK [x, y] (oba záporné, jako vrací geokodér) → [lon, lat] WGS84
export function toWgs(x, y) {
  const X = -y, Y = -x;   // Křovák klasicky: X k jihu, Y k západu
  const ro = Math.hypot(X, Y), eps = Math.atan2(Y, X), D = eps / K.n;
  const S = 2 * Math.atan((K.ro0 / ro) ** (1 / K.n) * Math.tan(K.s0 / 2 + Math.PI / 4)) - Math.PI / 2;
  const U = Math.asin(Math.cos(K.ad) * Math.sin(S) - Math.sin(K.ad) * Math.cos(S) * Math.cos(D));
  const V = Math.asin(Math.cos(S) * Math.sin(D) / Math.cos(U));
  let lat = U;
  for (let i = 0; i < 8; i++)
    lat = 2 * (Math.atan(K.k ** (-1 / K.alfa) * Math.tan(U / 2 + Math.PI / 4) ** (1 / K.alfa) * ((1 + K.e * Math.sin(lat)) / (1 - K.e * Math.sin(lat))) ** (K.e / 2)) - Math.PI / 4);
  const lon = K.lam0 - V / K.alfa;
  const [la, lo] = fromCart(helmert(toCart(lat, lon, 0, BES), 1), WGS);
  return [lo / D2R, la / D2R];
}
// [lon, lat] WGS84 → S-JTSK [x, y] (záporné)
export function fromWgs(lon, lat) {
  const [fi, la] = fromCart(helmert(toCart(lat * D2R, lon * D2R, 0, WGS), -1), BES);
  const U = 2 * (Math.atan(K.k * Math.tan(fi / 2 + Math.PI / 4) ** K.alfa / ((1 + K.e * Math.sin(fi)) / (1 - K.e * Math.sin(fi))) ** (K.alfa * K.e / 2)) - Math.PI / 4);
  const V = K.alfa * (K.lam0 - la);
  const S = Math.asin(Math.cos(K.ad) * Math.sin(U) + Math.sin(K.ad) * Math.cos(U) * Math.cos(V));
  const D = Math.asin(Math.cos(U) * Math.sin(V) / Math.cos(S)), eps = K.n * D;
  const ro = K.ro0 * Math.tan(K.s0 / 2 + Math.PI / 4) ** K.n / Math.tan(S / 2 + Math.PI / 4) ** K.n;
  return [-ro * Math.sin(eps), -ro * Math.cos(eps)];
}
