# Resonate ─ Sonic Seasoning Synthesizer

**Resonate** is an interactive, minimalist web application that demonstrates **Sonic Seasoning** (crossmodal taste alteration via sound). 

Using the browser's native **Web Audio API**, it synthesizes specific real-time sound frequencies, modulations, and waveforms that align with multisensory cognitive science to alter how you perceive taste profiles: **Sweet**, **Bitter**, **Sour**, and **Crispy**.

🌐 **Live Demo:** [https://unlimi.sh](https://unlimi.sh) (or your deployment URL)

---

## 🧪 Scientific & Sound Design Principles

Sonic seasoning is the practice of pairing sound with taste or flavor to modify its characteristics. This application implements four distinct modes based on academic research in crossmodal perception:

### 🍬 1. Sweet (Sweetness-enhancement)
* **Acoustic Profile:** High pitch (1000 Hz+), clean sinusoidal waveform, and slow vibrato LFO.
* **Theory:** Soft, high-pitched, flowing sounds stimulate the brain to perceive sweetness up to 10-15% stronger. Excellent for mitigating the bitter notes of dark chocolate. *(Ref: Crisinel & Spence, 2012)*

### ☕ 2. Bitter (Bitterness-enhancement)
* **Acoustic Profile:** Low pitch (80-120 Hz), rich sawtooth & square waves, low-pass filter resonance, and waveshaper distortion.
* **Theory:** Deep, distorted, low-frequency soundscapes evoke associations of depth, heavy texture, and bitterness. Pair it with black coffee or dark chocolate. *(Ref: Spence et al., 2015)*

### 🍋 3. Sour (Sourness-enhancement)
* **Acoustic Profile:** High-pitch triangle wave with fast pitch vibrato and rapid tremolo volume gating.
* **Theory:** Squeaky, dissonant, and rapidly pulsating metallic sounds accentuate acidity, sharpness, and juiciness. Try it with citrus, sour gummies, or plums. *(Ref: Bronner et al., 2012)*

### 🧇 4. Crispy (Auditory Crispness)
* **Acoustic Profile:** Continuous white noise with a high-pass filter (5000 Hz+) combined with random high-frequency crackle bursts.
* **Theory:** Sound feeds directly into our perception of texture. High-frequency crackle mimics the physical crunch of fresh, crispy food, shifting the brain's evaluation of texture. *(Ref: Zampini & Spence, 2004)*

---

## 🕹️ How to Interact
1. Put on high-quality headphones.
2. Click **"体験を開始する" (Start Session)** on the onboarding screen.
3. Select a flavor mode (Sweet, Bitter, Sour, Crispy).
4. Tap or drag your cursor/finger on the **XY Tuning Pad**:
   - **X-Axis:** Fine-tunes key frequencies or noise cutoff.
   - **Y-Axis:** Modulates modulation depth, vibrato rate, or chew speed.
5. Move the **Volume Slider** to set a comfortable listening level.
6. Click the active flavor button again to **toggle the audio off**.

---

## 🛠️ Features & Tech Stack
* **Web Audio API:** Zero external audio files or dependencies. Sound is procedurally synthesized in real-time.
* **Physics-based Easing:** XY Cursor movement uses linear interpolation (LERP) for smooth, lag-free parameter tracking.
* **Vanilla Canvas Visualizer:** Draws a real-time waveform reflection in the background.
* **Premium Glassmorphism UI:** Responsive, minimalist dark mode designed to focus attention on sound and taste.
* **SEO & Semantic HTML5:** Configured with proper structure and optimized for performance.

---

## 🚀 Running Locally

Since this project consists of static files (HTML, CSS, and Vanilla JS), it does not require any build tools or dependencies.

### Option A: Local Static Server (Recommended)
You can run a local server using Python or Node.js:
```bash
# Using Python
python3 -m http.server 8000

# Using Node.js (npx)
npx serve .
```
Then navigate to `http://localhost:8000` (or `http://localhost:3000`) in your browser.

### Option B: Open Directly
Simply double-click `index.html` to open it in your browser. Note that some browsers restrict Web Audio API operations on the `file://` protocol, so a local server is recommended.

---

## 📄 License
This project is open-source. Created by [unlimi.sh](https://unlimi.sh).
