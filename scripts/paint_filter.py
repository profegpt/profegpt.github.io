"""Paint photographs in oil: an anisotropic generalized Kuwahara filter (Papari et al. / Kyprianidis et al.).

Each output size is painted at its own resolution (the brush is a fixed fraction of the picture, so it reads the same on
screen at either size). The strokes follow the edges: the picture's local orientation (from the structure tensor) picks
one of four filter banks whose eight soft sectors are stretched along that orientation.
"""
import numpy as np
from PIL import Image
from scipy.signal import fftconvolve
from scipy.ndimage import gaussian_filter, sobel

def sector_bank(r, angle, stretch=2.0, n=8, q_sigma=0.4):
    size = 2 * r + 1
    y, x = np.mgrid[-r:r + 1, -r:r + 1].astype(np.float32)
    c, s = np.cos(angle), np.sin(angle)
    u = (c * x + s * y) / stretch          # along the edge: longer reach
    v = (-s * x + c * y)                   # across the edge
    rad = np.hypot(u, v)
    radial = np.exp(-(rad ** 2) / (2 * (r / 2.0) ** 2)) * (rad <= r)
    theta = np.arctan2(v, u)
    bank = []
    for i in range(n):
        centre = 2 * np.pi * i / n
        d = np.angle(np.exp(1j * (theta - centre)))
        angular = np.exp(-(d ** 2) / (2 * (np.pi / n * 1.2) ** 2))
        k = radial * angular
        k[r, r] = radial[r, r] / n
        bank.append((k / k.sum()).astype(np.float32))
    return bank

def kuwahara_aniso(img, r, q=8.0, scale=60.0, bins=4):
    a = img.astype(np.float32) / 255.0
    gray = a @ np.array([0.299, 0.587, 0.114], np.float32)
    gx, gy = sobel(gray, 1), sobel(gray, 0)
    sm = max(1.0, r / 2)
    jxx, jyy, jxy = gaussian_filter(gx * gx, sm), gaussian_filter(gy * gy, sm), gaussian_filter(gx * gy, sm)
    edge = 0.5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2       # direction along the edge
    which = (np.round(((edge % np.pi) / np.pi) * bins) % bins).astype(int)
    out = np.zeros_like(a)
    sq = a * a
    for b in range(bins):
        mask = which == b
        if not mask.any():
            continue
        bank = sector_bank(r, b * np.pi / bins)
        num = np.zeros_like(a); den = np.zeros(a.shape[:2], np.float32)
        for k in bank:
            m = np.stack([fftconvolve(a[..., ch], k, mode='same') for ch in range(3)], -1)
            m2 = np.stack([fftconvolve(sq[..., ch], k, mode='same') for ch in range(3)], -1)
            std = np.sqrt(np.clip(m2 - m * m, 0, None).sum(-1))
            w = 1.0 / (1.0 + (std * scale) ** q)
            num += m * w[..., None]; den += w
        res = num / np.maximum(den, 1e-8)[..., None]
        out[mask] = res[mask]
    return np.clip(out * 255, 0, 255).astype(np.uint8)

def paint(im, width):
    im = im.copy(); im.thumbnail((width, width * 3), Image.LANCZOS)
    r = max(3, round(im.width / 170))
    return Image.fromarray(kuwahara_aniso(np.asarray(im.convert('RGB')), r))
