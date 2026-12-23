"""Regenerate compact waveform envelopes from the existing authorised MP3s.

Run with Python 3 and ffmpeg installed. This is an offline asset-preparation
step, not a deployment dependency. Each bar is RMS amplitude over one interval.
"""
import array
import json
import math
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
waveforms = {}
for project in ("edenfi", "breshna"):
    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(root / "dist/assets/testimonials" / f"{project}.mp3"),
        "-ac", "1", "-ar", "8000", "-f", "s16le", "-",
    ])
    samples = array.array("h", pcm)
    if sys.byteorder != "little":
        samples.byteswap()
    rms = []
    for i in range(36):
        section = samples[len(samples) * i // 36:len(samples) * (i + 1) // 36]
        rms.append(math.sqrt(sum(value * value for value in section) / max(len(section), 1)))
    peak = max(rms) or 1
    waveforms[project] = [round(4 + 24 * value / peak) for value in rms]

destination = root / "src/portfolio/testimonial-waveforms.json"
destination.write_text(json.dumps(waveforms, indent=2) + "\n")
print(f"Wrote 36 audio-derived bars per recording to {destination.relative_to(root)}")
