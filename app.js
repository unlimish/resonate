document.addEventListener('DOMContentLoaded', () => {
  const audioEngine = new SonicSeasoningEngine();

  // DOM Elements
  const onboarding = document.getElementById('onboarding');
  const startBtn = document.getElementById('start-btn');
  const appContainer = document.querySelector('.app-container');
  const activeModeLabel = document.getElementById('active-mode-label');
  const tasteButtons = document.querySelectorAll('.taste-btn');
  
  const xyPad = document.getElementById('xy-pad');
  const xyCursor = document.getElementById('xy-cursor');
  const volumeSlider = document.getElementById('volume-slider');
  const stopAudioBtn = document.getElementById('stop-audio-btn');
  
  const theoryTitle = document.getElementById('theory-title');
  const theoryText = document.getElementById('theory-text');
  
  const canvas = document.getElementById('visualizer');
  const canvasCtx = canvas.getContext('2d');

  // Theory mapping by mode
  const theoryInfo = {
    sweet: {
      title: "🍬 高音域の甘味強調効果 (Sweetness-enhancement)",
      text: "高ピッチ（1000Hz以上）で澄んだ丸みのある音色（サイン波やオルゴール風の響き）は、脳の多感覚処理によって『甘味』の知覚を最大10〜15%向上させます。ダークチョコレートの苦味を抑え、甘くソフトに感じさせる効果があります。（参考文献: Crisinel & Spence, 2012）"
    },
    bitter: {
      title: "☕ 低周波の苦味・コク強調効果 (Bitterness-enhancement)",
      text: "低音域（80〜120Hz）のノコギリ波や歪んだ重い音色は、脳に『苦味』『深み』『コク』を強く連想させます。ブラックコーヒーやカカオ分の高いチョコレートに合わせると、味わいが一段と深く、重厚になります。（参考文献: Spence et al., 2015）"
    },
    sour: {
      title: "🍋 高周波・不協和音の酸味刺激 (Sourness-enhancement)",
      text: "高いピッチで、かつ小刻みで不協和音的なピッチ変調（ビブラート）や金属的なトーンは、酸味の強さと鋭さを引き立てます。レモンや梅干し、サワーグミの果汁感をよりシャープに感じさせます。（参考文献: Bronner et al., 2012）"
    },
    crispy: {
      title: "🧇 食感・クリスピー感の錯覚 (Auditory Crispness)",
      text: "5000Hz以上のハイパス処理されたホワイトノイズや不規則なクリック音は、食べ物を噛む咀嚼音とクロスモーダルに調和し、食材がより『新鮮でサクサクしている』という質感の評価を劇的に向上させます。（参考文献: Zampini & Spence, 2004）"
    }
  };

  // State
  let isDragging = false;
  let animationId = null;

  // Easing physics state
  let currentX = 0.5;
  let currentY = 0.5;
  let targetX = 0.5;
  let targetY = 0.5;

  // Physics animation loop for smooth cursor movement
  function updateCursorPhysics() {
    requestAnimationFrame(updateCursorPhysics);
    
    const easing = 0.08; // Control acceleration / slide speed
    const dx = targetX - currentX;
    const dy = targetY - currentY;
    
    if (Math.abs(dx) > 0.0001 || Math.abs(dy) > 0.0001) {
      currentX += dx * easing;
      currentY += dy * easing;
      
      updateXYCursor(currentX, currentY);
      
      // Update audio parameters with smoothed values
      const invertedY = 1.0 - currentY;
      audioEngine.updateParameters(currentX, invertedY);
    }
  }

  // Start physics loop immediately
  updateCursorPhysics();

  // Resize canvas helper
  function resizeCanvas() {
    canvas.width = canvas.clientWidth * window.devicePixelRatio;
    canvas.height = canvas.clientHeight * window.devicePixelRatio;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Onboarding Start Action
  startBtn.addEventListener('click', () => {
    audioEngine.init();
    audioEngine.start();
    
    // Hide onboarding, show main UI
    onboarding.style.opacity = '0';
    setTimeout(() => {
      onboarding.style.display = 'none';
      appContainer.classList.remove('hidden');
      resizeCanvas();
      
      // Auto-select sweet mode as initial showcase
      selectMode('sweet');
      // Start visualization loop
      startVisualizer();
    }, 400);
  });

  // Switch Seasoning Mode
  function selectMode(mode) {
    audioEngine.setMode(mode);
    
    // Update active UI classes
    tasteButtons.forEach(btn => {
      if (btn.getAttribute('data-mode') === mode) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update label
    activeModeLabel.textContent = `${mode.toUpperCase()} ACTIVE`;
    
    // Update theme accents (CSS variable)
    const color = getComputedStyle(document.documentElement).getPropertyValue(`--${mode}-color`);
    const glow = getComputedStyle(document.documentElement).getPropertyValue(`--${mode}-glow`);
    document.documentElement.style.setProperty('--accent-color', color.trim());
    document.documentElement.style.setProperty('--accent-glow', glow.trim());

    // Update theory tip
    theoryTitle.textContent = theoryInfo[mode].title;
    theoryText.textContent = theoryInfo[mode].text;

    // Reset XY cursor and targets to center
    targetX = 0.5;
    targetY = 0.5;
    currentX = 0.5;
    currentY = 0.5;
    updateXYCursor(0.5, 0.5);
    audioEngine.updateParameters(0.5, 0.5);
  }

  tasteButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      selectMode(mode);
    });
  });

  // XY Pad Interaction
  function handlePadMove(e) {
    const rect = xyPad.getBoundingClientRect();
    let clientX, clientY;
    
    // Handle touch/mouse events
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    // Calculate relative coordinates 0 to 1
    let x = (clientX - rect.left) / rect.width;
    let y = (clientY - rect.top) / rect.height;

    // Clamp values
    targetX = Math.max(0, Math.min(1, x));
    targetY = Math.max(0, Math.min(1, y));
  }

  function updateXYCursor(x, y) {
    xyCursor.style.left = `${x * 100}%`;
    xyCursor.style.top = `${y * 100}%`;
  }

  // Mouse/Touch bindings for XY Pad
  const startDrag = (e) => {
    isDragging = true;
    handlePadMove(e);
  };

  const doDrag = (e) => {
    if (!isDragging) return;
    handlePadMove(e);
  };

  const endDrag = () => {
    isDragging = false;
  };

  xyPad.addEventListener('mousedown', startDrag);
  window.addEventListener('mousemove', doDrag);
  window.addEventListener('mouseup', endDrag);

  xyPad.addEventListener('touchstart', startDrag, { passive: true });
  window.addEventListener('touchmove', doDrag, { passive: true });
  window.addEventListener('touchend', endDrag);

  // Volume slider event
  volumeSlider.addEventListener('input', (e) => {
    audioEngine.setVolume(parseFloat(e.target.value));
  });

  // Stop Audio Button Action
  stopAudioBtn.addEventListener('click', () => {
    audioEngine.stopAllNodes();
    audioEngine.currentMode = null;
    
    // Clear active classes in UI
    tasteButtons.forEach(btn => btn.classList.remove('active'));
    activeModeLabel.textContent = 'SELECT A TASTE';
    
    // Reset accent color to neutral/default dark glow
    document.documentElement.style.setProperty('--accent-color', 'var(--text-sub)');
    document.documentElement.style.setProperty('--accent-glow', 'rgba(255, 255, 255, 0.02)');
  });

  // Audio Visualizer Renderer
  function startVisualizer() {
    const bufferLength = audioEngine.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
      animationId = requestAnimationFrame(draw);
      
      const width = canvas.width;
      const height = canvas.height;
      
      audioEngine.analyser.getByteTimeDomainData(dataArray);

      // Clean canvas
      canvasCtx.clearRect(0, 0, width, height);

      // Visual line settings
      const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim();
      canvasCtx.lineWidth = 3 * window.devicePixelRatio;
      canvasCtx.strokeStyle = accentColor;
      canvasCtx.shadowBlur = 15;
      canvasCtx.shadowColor = accentColor;
      
      canvasCtx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        // Wave data range: 0 to 255. Midpoint is 128
        const v = dataArray[i] / 128.0;
        // Damp amplitude visual representation slightly to look sleek
        const y = ((v - 1.0) * 0.45 + 1.0) * (height / 2);

        if (i === 0) {
          canvasCtx.moveTo(x, y);
        } else {
          canvasCtx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      canvasCtx.lineTo(width, height / 2);
      canvasCtx.stroke();
    }

    draw();
  }
});
