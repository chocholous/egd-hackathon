"""Převod S-JTSK (EPSG:5514) ↔ WGS84 bez serveru – totéž co krovak.js (transformace EPSG:1623, ČÚZK, ~1 m).
Výchozí transformace GeometryServeru ČÚZK je NGA (EPSG:15965) s chybou ~10 m, proto ji nepoužíváme."""
from math import asin, atan, atan2, cos, hypot, pi, radians, degrees, sin, sqrt, tan

BES = (6377397.155, 1 / 299.1528128)
WGS = (6378137.0, 1 / 298.257223563)
TOWGS = (570.8, 85.7, 462.8, 4.998, 1.587, 5.261, 3.56)   # dx, dy, dz (m), rx, ry, rz (″), ppm

_e2 = BES[1] * (2 - BES[1]); _e = sqrt(_e2); _fi0 = radians(49.5)
_alfa = sqrt(1 + _e2 * cos(_fi0) ** 4 / (1 - _e2))
_uq = radians(59 + 42 / 60 + 42.69689 / 3600); _u0 = asin(sin(_fi0) / _alfa)
_k = tan(_u0 / 2 + pi / 4) / tan(_fi0 / 2 + pi / 4) ** _alfa * ((1 + _e * sin(_fi0)) / (1 - _e * sin(_fi0))) ** (_alfa * _e / 2)
_n0 = BES[0] * sqrt(1 - _e2) / (1 - _e2 * sin(_fi0) ** 2); _s0 = radians(78.5); _n = sin(_s0)
_ro0 = 0.9999 * _n0 / tan(_s0); _ad = pi / 2 - _uq; _lam0 = radians(24 + 50 / 60)


def _cart(lat, lon, el):
    a, f = el; e2 = f * (2 - f); N = a / sqrt(1 - e2 * sin(lat) ** 2)
    return (N * cos(lat) * cos(lon), N * cos(lat) * sin(lon), N * (1 - e2) * sin(lat))


def _geo(p, el):
    a, f = el; e2 = f * (2 - f); x, y, z = p; r = hypot(x, y); lat = atan2(z, r * (1 - e2))
    for _ in range(6):
        N = a / sqrt(1 - e2 * sin(lat) ** 2); lat = atan2(z + e2 * N * sin(lat), r)
    return lat, atan2(y, x)


def _helmert(p, sign):
    dx, dy, dz = (v * sign for v in TOWGS[:3]); rx, ry, rz = (radians(v / 3600) * sign for v in TOWGS[3:6]); m = 1 + TOWGS[6] * 1e-6 * sign
    x, y, z = p
    return (dx + m * (x - rz * y + ry * z), dy + m * (rz * x + y - rx * z), dz + m * (-ry * x + rx * y + z))


def to_wgs(x, y):
    """S-JTSK (x, y záporné) → (lon, lat)"""
    X, Y = -y, -x; ro = hypot(X, Y); D = atan2(Y, X) / _n
    S = 2 * atan((_ro0 / ro) ** (1 / _n) * tan(_s0 / 2 + pi / 4)) - pi / 2
    U = asin(cos(_ad) * sin(S) - sin(_ad) * cos(S) * cos(D)); V = asin(cos(S) * sin(D) / cos(U))
    lat = U
    for _ in range(8):
        lat = 2 * (atan(_k ** (-1 / _alfa) * tan(U / 2 + pi / 4) ** (1 / _alfa) * ((1 + _e * sin(lat)) / (1 - _e * sin(lat))) ** (_e / 2)) - pi / 4)
    la, lo = _geo(_helmert(_cart(lat, _lam0 - V / _alfa, BES), 1), WGS)
    return degrees(lo), degrees(la)
