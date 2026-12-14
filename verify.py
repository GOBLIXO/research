"""Check the public December 14 snapshot with Python's standard library."""
import csv
import hashlib
import json
from pathlib import Path

base = Path(__file__).resolve().parent
for line in (base / "SHA256SUMS").read_text().splitlines():
    digest, filename = line.split()
    if hashlib.sha256((base / filename).read_bytes()).hexdigest() != digest:
        raise ValueError(filename)

def rows(name):
    with (base / name).open(encoding="utf8", newline="") as stream:
        return list(csv.DictReader(stream))

images = rows("results.csv")
assert len(images) == len({r["sha256"] for r in images}) == 640
for width, expected in [(80, [40, 0]), (96, [40, 40])]:
    group = [r for r in images if int(r["px"]) == width and r["length"] == "44"]
    hits = [sum(r[lib] == "exact" for r in group) for lib in ["jsQR", "ZXing"]]
    assert len(group) == 40 and hits == expected
    print("QR", width, hits)

data = json.loads((base / "wallet-evidence.json").read_text())
covered = {w["id"] for w in data["wallets"] if "recovery" in w["evidence"]}
both = sum(set(pair) <= covered for pair in data["pairs"])
assert (len(covered), both) == (18, 16)
print("Recovery profiles and pairs", len(covered), both)

quotes = rows("solana-swap-quotes.csv")
sample = [q for q in quotes if q["capture_id"] == "recheck" and q["input_usdc"] == "500" and q["slippage_bps"] == "75"]
assert len(quotes) == 19 and len(sample) == 2
a, b = [int(row["expected_sol_lamports"]) for row in sample]
assert abs(a-b) == 2475640
print("Quote difference in lamports", abs(a-b))
