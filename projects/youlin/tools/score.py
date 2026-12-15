"""24-second original score for the camera tour. All voices generated at 48 kHz."""

import numpy as np
from scipy import signal
from scipy.io import wavfile
from pathlib import Path
import sys

sr = 48000
T = 24
rng = np.random.default_rng(350)
twopi = 2 * np.pi
N = sr * T
bus = np.zeros((N, 2), np.float64)
times = np.arange(N) / sr


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def put(at, wave, gain, pan=0):
    a = round(at * sr)
    k = min(len(wave), N - a)
    if k <= 0:
        return
    stereo = np.sqrt([(1 - pan) * 0.5, (1 + pan) * 0.5])
    bus[a : a + k, :] += gain * wave[:k, None] * stereo


def timeline(d):
    return np.arange(int(d * sr)) / sr


def noise(length, band, order=2):
    filt = signal.butter(order, band, fs=sr, btype="bandpass", output="sos")
    y = signal.sosfilt(filt, rng.standard_normal(length))
    return y / np.std(y)


def harp(at, m, gain, pan=0, decay=1.0, glass=0):
    f = hz(m)
    t = timeline(4.3 * decay)
    y = 0
    for ratio, level, fall in [
        (1, 1, 1),
        (2.0007, 0.377, 0.637),
        (3.002, 0.16, 0.44),
        (4.031, 0.052, 0.326),
        (5.066, 0.023, 0.213),
        (6.18, 0.014, 0.16),
    ]:
        phase = twopi * (ratio * f * (t + 0.000023 * (1.0 - np.exp(-63 * t))))
        y += level * np.exp((-2.67 * t) / (fall * decay)) * np.sin(phase + ratio * 0.14)
        if ratio < 2.6:
            y += 0.24 * level * np.sin(phase + twopi * 0.84 * t) * np.exp(-3.67 * t / decay)
    if glass:
        y += glass * (
            0.315 * np.sin(twopi * f * 2.715 * t) * np.exp(-6.5 * t)
            + 0.13 * np.sin(twopi * f * 4.02 * t) * np.exp(-9 * t)
        )
    y += 0.054 * noise(len(t), (1460, 4960)) * np.exp(-121 * t)
    y *= 1 - np.exp(-470 * t)
    put(at, y, gain, pan)


def pad(at, notes, length, volume):
    t = timeline(length)
    for i, m in enumerate(notes):
        pan = (-1 if i % 2 else 1) * (0.18 + 0.075 * i)
        f = hz(m)
        env = np.minimum(1, t / 0.924) * np.minimum(1, (length - t) / 1.73)
        env = 0.5 - 0.5 * np.cos(np.pi * env)
        phase = twopi * t * f
        yy = 0
        for shift in [-0.24, 0.16]:
            yy += 0.48 * np.sin(phase + twopi * t * shift + 1.454 * np.sin(1.71 * t + i * 1.5))
            yy += 0.141 * np.sin(2 * phase + twopi * t * shift * 0.9 + 0.93 * np.sin(t * 1.12 + i))
            yy += 0.047 * np.sin(3 * phase - t * 0.45)
        put(at, env * yy, volume / (1 + i * 0.422), pan)


def puff(at, d, amp, pan=0):
    t = timeline(d)
    y = noise(len(t), (182, 822), 3) * 0.783 + noise(len(t), (1611, 3917), 2) * 0.143
    put(at, y * np.sin(np.pi * t / d) ** 2, amp, pan)


def bubble(at, f, amp, pan, d=0.18):
    t = timeline(d)
    w = twopi * f * (t + 1.11 * t**2 / d)
    put(at, np.sin(w) * (1 - np.exp(-246 * t)) * np.exp(-7 * t / d), amp, pan)


def chock(at, n, pan):
    t = timeline(0.137)
    a = twopi * t
    y = 0
    for f, g, k in [(781, 0.42, 65), (1497, 0.37, 104), (2813, 0.226, 76), (4881, 0.107, 144)]:
        y += g * np.sin(a * f * (1.125 if n % 2 else 1)) * np.exp(-k * t)
    y += 0.346 * noise(len(t), (1700, 7100)) * np.exp(-359 * t)
    y *= 1 - np.exp(-2480 * t)
    put(at, y, 0.031 if n % 2 else 0.046, pan)


# Slow current. The harmonic score is based around D, its fifth and the open ninth.
for side in (-1, 1):
    bed = noise(N, (86, 418), 2) * 0.0066 + noise(N, (500, 1780), 3) * 0.0014
    put(0, bed * (0.68 + 0.25 * np.sin(times * 0.75 + side * 1.92)), 1, side * 0.891)
for at, notes, l, v in [
    (0, [38, 45, 54, 62, 64], 5.17, 0.085),
    (2.94, [35, 42, 50, 57, 64], 4.85, 0.072),
    (5.78, [31, 43, 50, 59, 66], 5.13, 0.085),
    (8.76, [35, 42, 54, 62, 69], 4.88, 0.073),
    (11.78, [33, 45, 52, 59, 62], 5.05, 0.079),
    (14.61, [31, 43, 50, 57, 59], 4.76, 0.092),
    (17.69, [33, 45, 52, 59, 64], 4.25, 0.068),
    (20.1, [38, 45, 50, 54, 64], 4.21, 0.106),
]:
    pad(at, notes, l, v)
for at, n, g, p, d in [
    (0.13, 50, 0.192, -0.21, 1.9),
    (0.258, 69, 0.143, 0.13, 1.224),
    (0.856, 76, 0.108, 0.25, 1.42),
    (1.608, 74, 0.167, -0.14, 1.49),
    (2.69, 69, 0.082, 0.05, 1.29),
    (3.083, 47, 0.119, -0.163, 1.53),
    (3.33, 66, 0.12, -0.24, 1.157),
    (3.909, 69, 0.119, 0.26, 0.927),
    (4.593, 71, 0.147, 0.14, 1.51),
    (5.354, 74, 0.084, 0.28, 1.26),
    (6.048, 55, 0.138, 0.08, 1.577),
    (6.142, 66, 0.11, -0.27, 1.392),
    (6.8, 64, 0.099, 0.12, 1.064),
    (7.48, 62, 0.101, 0.362, 1.71),
    (8.194, 59, 0.076, 0.24, 1.176),
    (9.088, 47, 0.166, -0.32, 1.528),
    (9.218, 66, 0.12, 0.031, 1.414),
    (10.061, 71, 0.128, 0.17, 1.38),
    (10.564, 74, 0.08, 0.266, 0.945),
    (11.183, 76, 0.091, 0.38, 1.28),
    (12.016, 57, 0.099, -0.365, 1.666),
    (12.136, 81, 0.135, 0.226, 1.93),
    (13.279, 76, 0.105, -0.144, 1.36),
    (13.9, 74, 0.077, 0.341, 1.17),
    (14.463, 69, 0.072, 0.226, 1.61),
    (15.056, 43, 0.128, 0.22, 1.738),
    (15.157, 62, 0.082, -0.359, 1.47),
    (15.928, 67, 0.057, -0.512, 1.36),
    (16.811, 71, 0.095, -0.52, 1.42),
    (17.915, 74, 0.077, -0.31, 1.21),
    (18.995, 76, 0.092, 0.136, 1.212),
    (19.919, 81, 0.074, 0.39, 1.206),
    (20.479, 38, 0.217, -0.288, 1.98),
    (20.569, 57, 0.144, 0.21, 1.51),
    (20.79, 66, 0.102, -0.15, 1.46),
    (21.196, 69, 0.084, 0.224, 1.314),
    (21.926, 74, 0.146, 0.053, 2.143),
    (22.661, 86, 0.044, 0.332, 1.08),
]:
    harp(at, n, g, p, d, float(n >= 70))
for n in range(15):
    chock(5.518 + 0.4732 * n, n, -0.27 + 0.45 * n / 15)
for at, d, g, p in [
    (2.651, 1.66, 0.009, -0.386),
    (6.9, 2.156, 0.014, 0.192),
    (9.797, 1.347, 0.009, 0.32),
    (11.726, 2.804, 0.014, -0.1),
    (14.15, 2.341, 0.013, 0.315),
    (19.628, 1.785, 0.018, 0.21),
]:
    puff(at, d, g, p)
for i, offset in enumerate((0, 0.36, 0.84, 1.384)):
    pan = (-0.49, -0.277, 0.16, 0.32)[i]
    bubble(16 + offset, (386, 553, 461, 644)[i], 0.074, pan)
    bubble(16.08 + offset, 788, 0.035, pan, 0.098)
    puff(16 + offset, 0.223, 0.011, pan)
for i, offset in enumerate((0.81, 1.9, 2.97, 3.9)):
    bubble(16 + offset, 296 + i * 53, 0.05, (-0.49, -0.28, 0.19, 0.37)[i], 0.251)
# Decorrelated, band-limited reverb tails, plus a stereo water echo.
dry = bus.copy()
for ch in (0, 1):
    t = timeline(3.46)
    ir = (0.86 * noise(len(t), (190, 2544), 1) + 0.33 * noise(len(t), (2355, 6355), 3)) * np.exp(-2.237 * t)
    ir *= np.minimum(1, t / 0.018)
    ir /= np.linalg.norm(ir)
    bus[:, ch] += 0.435 * signal.fftconvolve(dry.mean(axis=1), ir, mode="full")[:N]
    for gap, level in [(0.413, 0.128), (0.849, 0.065)]:
        k = int(sr * (gap + 0.008 * ch))
        bus[k:, ch] += dry[:-k, 1 - ch] * level
bus = signal.sosfilt(signal.butter(2, 38, fs=sr, btype="highpass", output="sos"), bus, axis=0)
bus *= ((np.minimum(1, times / 0.094)) * (0.5 - 0.5 * np.cos(np.pi * np.minimum(1, (24 - times) / 1.185))))[
    :, None
]
bus = np.tanh(bus * 2.75)
bus *= 0.847 / np.max(np.abs(bus))
dest = Path(sys.argv[1] if len(sys.argv) > 1 else "dist/Youlin.wav")
wavfile.write(dest, sr, np.int16(np.rint(bus * 32767)))
print(dest, "peak", np.max(abs(bus)), "rms", np.sqrt(np.mean(bus**2)), "duration", len(bus) / sr)
