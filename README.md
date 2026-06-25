<div align="center">

# GenSpectrum

### A Multi-Model, Multi-Task Text-to-Image Corpus

[![Project Page](https://img.shields.io/badge/🌐_Project_Page-GenSpectrum-0072B2?style=flat-square)](https://joeleelyf.github.io/GenSpectrum/)
[![Paper](https://img.shields.io/badge/📄_Paper-PDF-b31b1b?style=flat-square)](paper/GenSpectrum.pdf)
[![arXiv](https://img.shields.io/badge/arXiv-coming_soon-lightgrey?style=flat-square)]()
[![Dataset](https://img.shields.io/badge/🤖_ModelScope-Dataset-624aff?style=flat-square)](https://modelscope.cn/datasets/joeleelyf/GenSpectrum)
[![License](https://img.shields.io/badge/License-Research--only-green?style=flat-square)](#-license--ethics)

_A prompt-aligned dataset & benchmark for studying frontier text-to-image generators._

<img src="assets/teaser.jpg" width="100%" alt="GenSpectrum teaser">

</div>

---

## 📖 Overview

The rapid progress of text-to-image (T2I) generation is increasingly driven by frontier
proprietary systems, yet public resources for systematically studying their behavior remain
limited. Existing corpora often focus on a **single generator**, cover **outdated models**, or
lack **prompt-aligned real images**, making it hard to compare modern generators or analyze
*why* they succeed and fail.

**GenSpectrum** is a large-scale, **prompt-aligned** dataset and benchmark for evaluating frontier
T2I models. Every prompt is rendered across up to **eight** state-of-the-art generators under a
single schema, and — for the `pexels` source — paired against a **real reference photograph**.
This makes GenSpectrum a general *testbed* rather than a single-task benchmark: the same corpus
supports cross-model comparison, prompt-following and in-image text-rendering analysis, generator
attribution, AI-generated image (AIGI) detection, and more.

> GenSpectrum is a **living resource**. This is the first release; we will add more generators,
> larger scale, image-editing pairs, video-generation data, and broader evaluation tasks over time.

## ✨ Highlights

- 🧩 **Prompt-aligned across models** — the prompt is the unit of alignment, so the *same* content
  can be compared side-by-side across all generators.
- 🖼️ **8 frontier generators** — GPT-Image-2, Gemini-3.1-Flash, Doubao-Seedream-5.0, Z-Image,
  Qwen-Image-2.0-Pro, and three SenseNova variants.
- 🔗 **Matched real / generated pairs** — 1,998 real photographs paired with images generated from
  their captions, enabling fair real-versus-generated study.
- 🗂️ **9 content domains, 3 sources** — design, commercial, typography, scenes, portraits, art,
  animals, automotive, and more, under one unified schema.
- 📊 **Multi-dimensional benchmark** — first downstream task (AIGI detection) ships with 16
  detectors evaluated; more tasks to come.

## 📦 Dataset at a Glance

| | |
|---|---|
| **Prompts** | **9,817** (7,818 generation-oriented + 1,999 from real photos) |
| **Images** | **72,523** (70,525 generated + 1,998 real) |
| **Generators** | 8 (7 evaluated; Qwen-Image-2.0-Pro kept but excluded from detection eval) |
| **Content domains** | 9 |
| **Sources** | `crawl` (3,818) · `dreamina` (4,000) · `pexels` (1,999) |
| **Storage** | ~279 GB · 42 Parquet shards · images inline as base64 |

<div align="center">
<img src="assets/composition.png" width="92%" alt="Dataset composition">
</div>

**Per-source roles.** The three pipelines are deliberately skewed toward different domains so their
union spans nine domains rather than a single distribution:

| Source | Prompt origin | #Prompts | Real img. | Role |
|---|---|--:|--:|---|
| `crawl` | API gallery + Xiaohongshu (LLM-rewritten) | 3,818 | — | design / commercial breadth |
| `dreamina` | Dreamina community prompts (sampled) | 4,000 | — | typography / scene / portrait |
| `pexels` | Real photos → VLM captions | 1,999 | 1,998 | matched real/fake pairs |

The `pexels` source starts from a real photograph, captions it with a vision–language model, and
feeds that caption back to a generator — yielding an image aligned to a genuine reference photo and
enabling a class-balanced real-versus-generated protocol.

<div align="center">
<img src="assets/realfake.jpg" width="46%" alt="Matched real/generated pairs">
</div>

## 🗂️ Taxonomy

Every prompt carries a two-level domain label (`category` → `sub_category`) assigned by an LLM
classifier over the *depicted image* rather than the prompt's surface form. The nine top-level
domains:

`Design/UI` · `Commercial/Ad` · `Text/Typography` · `Scene/Landscape` · `Person/Portrait` ·
`Art/Illustration` · `Animal` · `Automotive` · `Other`

## 🧱 Data Schema

Each row follows a single **15-field** schema; all images are stored **inline as base64-encoded
PNG** so a prompt and all of its renders travel together.

| Field | Type | Notes |
|---|---|---|
| `id` | string | `{type}_{case_num}_{variant_idx}` |
| `source` | string | `crawl` / `dreamina` / `pexels` |
| `category`, `sub_category` | string | two-level domain label |
| `prompt` | string | prompt used for generation |
| `original_prompt` | string | pre-rewrite prompt (when applicable) |
| `real_image` | string\|null | base64 real photo — **`pexels` only** |
| `generated_gpt_image_2` | string\|null | base64 PNG |
| `generated_gemini_3_1_flash_image_preview` | string\|null | base64 PNG |
| `generated_doubao_seedream_5_0_260128` | string\|null | base64 PNG |
| `generated_z_image` | string\|null | base64 PNG |
| `generated_qwen_image_2_0_pro` | string\|null | base64 PNG |
| `generated_sensenova` | string\|null | base64 PNG |
| `generated_sensenova_mot_sft` | string\|null | base64 PNG |
| `generated_sensenova_mot_infographic` | string\|null | base64 PNG |

A model field is `null` when that generator did not render the prompt (coverage is uneven by
design, mirroring real API access).

## ⬇️ Download

The dataset is hosted on **ModelScope**: <https://modelscope.cn/datasets/joeleelyf/GenSpectrum>

```bash
# Option 1 — ModelScope CLI (recommended)
pip install modelscope
modelscope download --dataset joeleelyf/GenSpectrum --local_dir ./GenSpectrum

# Option 2 — git (requires git-lfs)
git lfs install
git clone https://www.modelscope.cn/datasets/joeleelyf/GenSpectrum.git

# Option 3 — Python SDK
python -c "from modelscope.msdatasets import MsDataset; MsDataset.load('joeleelyf/GenSpectrum')"
```

> The corpus is ~279 GB. Shards are independent — you can download and read a single Parquet file
> without the whole set.

## 🚀 Quickstart

```python
import io, glob, base64
import pandas as pd
from PIL import Image

# Each of the 42 shards is self-contained; read one to start.
shard = sorted(glob.glob("GenSpectrum/**/*.parquet", recursive=True))[0]
df = pd.read_parquet(shard)

row = df.iloc[0]
print(row["id"], row["source"], row["category"], "→", row["sub_category"])
print(row["prompt"])

# Images are inline base64-encoded PNGs (None when a model didn't render this prompt).
def decode(cell):
    return Image.open(io.BytesIO(base64.b64decode(cell))) if cell else None

decode(row["generated_gpt_image_2"]).save("gpt_image_2.png")

# The real reference photo exists only for the `pexels` source.
real = decode(row["real_image"])
if real is not None:
    real.save("real.png")
```

## 🔬 Benchmark: AI-Generated Image Detection

As a first case study we benchmark **16 off-the-shelf detectors** (8 discriminative + 8 generative)
on **prompt-matched `pexels` pairs**: the 1,998 real photographs against each generator's `pexels`
fakes, one generator at a time. We report per-generator **balanced accuracy (BAcc)** and its mean
over the seven evaluated generators.

**The headline: no single detector is robust across all generators.**

| Detector | Type | Mean BAcc ↑ |
|---|:--:|:--:|
| **DDA** | disc | **0.871** |
| SAFE | disc | 0.837 |
| OmniVL-Guard-2B | gen | 0.835 |
| Effort | disc | 0.784 |
| MIRROR | disc | 0.769 |
| Veritas | gen | 0.733 |
| DRCT | disc | 0.715 |
| FakeVLM | gen | 0.708 |
| AlignedForensics | disc | 0.683 |
| FatFormer | disc | 0.675 |

<div align="center">
<img src="assets/heatmap.png" width="88%" alt="Per-generator fake-recall heatmap">
</div>

- **DDA** is the most consistent (still 0.71 on its hardest generator).
- **SAFE** is best on the older five generators (0.96–0.98) yet **collapses to ~0.50** on the two
  newest — **Gemini-3.1-Flash** and **Doubao-Seedream-5.0** — even as its real-recall stays at 0.98.
- The two newest generators expose **complementary blind spots**: they break *different* detector
  families, so almost no detector collapses on both.

See the [paper](paper/GenSpectrum.pdf) for the full 16-detector table and per-generator analysis.

## 🗺️ Roadmap

GenSpectrum is designed to grow — in generators and, especially, in **tasks**:

- **More generators** — keep pace with the frontier (future GPT-Image, Gemini, Seedream, Qwen-Image,
  Z-Image, SenseNova, Nano-Banana families) with versioned metadata.
- **Scale & domains** — more prompts, more matched real images, a refined taxonomy, targeted hard
  cases (dense text, hands/faces, reflections, small objects, multi-object interactions).
- **Beyond T2I** — image-editing pairs, multi-turn editing trajectories, and video generation.
- **Multi-dimensional evaluation** — quality, aesthetics, realism, prompt following, attribute &
  spatial reasoning, in-image text rendering, style control, generator attribution.
- **Mechanistic analysis** — move from leaderboards toward *why* a model wins or fails.

## 📜 Citation

If you find GenSpectrum useful, please cite:

```bibtex
@misc{yan2026genspectrum,
  title        = {GenSpectrum: A Multi-Model, Multi-Task Text-to-Image Corpus},
  author       = {Yan, Juncheng and Li, Yifei and Zhang, Yanran and Zheng, Yu and
                  Zhang, Borui and Fu, Bin and Qiao, Yu and Lu, Jiwen},
  year         = {2026},
  howpublished = {Preprint / Technical Report},
  url          = {https://github.com/JoeLeelyf/GenSpectrum}
}
```

## ⚖️ License & Ethics

- **Real photographs** originate from [Pexels](https://www.pexels.com/) and are used under its
  license; community prompts and gallery cases are aggregated from public sources with provenance
  recorded per entry.
- GenSpectrum is intended for **research** on generative-model analysis, detection, attribution, and
  model comparison. It is **not** intended for training systems to evade detection or to impersonate
  individuals. Generated content may reflect biases of the underlying models.
- Large language models were used as pipeline components (prompt rewriting, taxonomy classification);
  all quantitative results were verified by the authors.

## 🙏 Acknowledgements

GenSpectrum builds on prompts aggregated from public sources including the
[awesome-gpt-image-2-API-and-Prompts](https://github.com/EvoLinkAI/awesome-gpt-image-2-API-and-Prompts)
gallery, the Dreamina community, and Pexels. We thank the providers of the eight generators whose
public APIs made this corpus possible.

---

<div align="center">
<sub>Juncheng Yan*, Yifei Li*, Yanran Zhang, Yu Zheng, Borui Zhang, Bin Fu, Yu Qiao, Jiwen Lu &nbsp;·&nbsp; Tsinghua University · Shanghai AI Laboratory &nbsp;·&nbsp; *equal contribution</sub>
</div>
