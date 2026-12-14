# GOBLIXO Research

[Research index](https://goblixo.pages.dev/research/) · [Citation records](references.bib) · [Methods and corrections](https://goblixo.pages.dev/about/#editorial)

Three research datasets, with the source code for the QR experiment. Snapshot dated 14 December 2026. The files contain test strings, public research records and historical quotes. No account, wallet or API key is needed to inspect them.

## Can two QR readers disagree on the same pixels?

[Read the experiment](https://goblixo.pages.dev/research/qr-size-test/) · [640 image records](results.csv)

For short messages at 80 pixels wide, jsQR matched the original text in 40 of 40 files. ZXing matched 0 of 40. At 96 pixels, both matched all 40. Each group contains 20 messages rendered as PNG and JPEG. These are software reads from image files. Cameras and wallet apps were outside the experiment.

To reproduce in a fresh checkout with Node.js 22.23.5, run the following in a shell. The script rewrites results.csv and creates samples/ containing the images for the first message pair.

```sh
npm ci
cp results.csv baseline.csv
node run.cjs
cmp baseline.csv results.csv
```

The original run used macOS ARM64 and libvips 8.18.7. If image hashes differ, check the platform and library versions before comparing reader outcomes. File hashes identify the encoded files. A miss means the reader returned no text. A mismatch means it returned different text.

## How well do wallet comparisons document recovery?

[Read the study](https://goblixo.pages.dev/research/wallet-evidence/) · [24 wallet profiles and 30 pairs](wallet-evidence.json)

Count the presence of the recovery field once per profile. A pair counts only when both profiles include the field. We found 18 profiles and 16 complete pairs. Missing entries indicate gaps in our records. We did not restore devices for this analysis.

## How far apart were the quotes for 500 USDC?

[Read the study](https://goblixo.pages.dev/research/solana-swap-quotes/) · [19 timestamped quotes](solana-swap-quotes.csv)

Compare rows within a capture and input amount. The November 28 recheck used 75 bps on both APIs. The expected outputs differed by 2,475,640 lamports. These are historical previews. Empty cells mean a value was unavailable. No orders were placed for this test.

## Verify and cite

Run `python3 verify.py` to check the three data files and reproduce the counts with Python 3.9 or later. For citations, include the study URL, capture date and the Git commit you used. The website may receive later updates.

GOBLIXO Editorial uses AI assistance for writing and code. The website includes disclosed affiliate links. This repository contains no paid placements. To report an error, open an issue with a file name, record identifier and a reproducible observation. Never include account credentials or private recovery material.
