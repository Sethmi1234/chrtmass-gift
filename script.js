// ============================================================================
// ROMANTIC CHRISTMAS SURPRISE — MAIN INTERACTIVE SCRIPT
// Plain JavaScript, zero dependencies, mobile-first, iPhone-safe Web Audio.
// ============================================================================

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. HELPER TO FILL PLACEHOLDERS FROM config.js
  // --------------------------------------------------------------------------
  function fillText(template, extraValues) {
    const values = Object.assign(
      {
        HIS_NAME: CONFIG.HIS_NAME,
        MY_NAME: CONFIG.MY_NAME,
      },
      extraValues || {}
    );

    return String(template).replace(/\{(\w+)\}/g, function (_, key) {
      return values[key] !== undefined ? values[key] : "";
    });
  }

  // Track timers so we can clean them up safely if needed
  const activeTimers = [];
  function schedule(fn, delayMs) {
    const id = window.setTimeout(fn, delayMs);
    activeTimers.push(id);
    return id;
  }

  // App state
  const state = {
    noTaps: 0,
    giftOpened: false,
    shuffledActivities: [],
    cardLocked: false,
    chosenActivity: null,
  };

  // --------------------------------------------------------------------------
  // 2. SCREEN SWITCHING (ONE SCREEN AT A TIME WITH SMOOTH FADE)
  // --------------------------------------------------------------------------
  function showScreen(screenId) {
    const screens = document.querySelectorAll(".screen");
    screens.forEach(function (el) {
      if (el.id === screenId) {
        el.classList.add("active");
      } else {
        el.classList.remove("active");
      }
    });
  }

  // --------------------------------------------------------------------------
  // 3. CONTINUOUS FALLING SNOW CANVAS (ALL SCREENS)
  // --------------------------------------------------------------------------
  function initSnow() {
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let flakes = [];

    function createFlake(randomY) {
      // Three depth layers: soft large bokeh flakes, medium flakes, tiny ice dust
      const layer = Math.random();
      const radius = layer < 0.16 ? 2.8 + Math.random() * 2.2 : layer < 0.65 ? 1.3 + Math.random() * 1.4 : 0.7 + Math.random() * 0.8;
      const speedY = layer < 0.16 ? 0.5 + Math.random() * 0.45 : layer < 0.65 ? 0.65 + Math.random() * 0.65 : 0.35 + Math.random() * 0.4;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10 - Math.random() * 24,
        radius: radius,
        speedY: speedY,
        swayAmp: 0.25 + Math.random() * 0.65,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.015,
        opacity: layer < 0.16 ? 0.32 + Math.random() * 0.25 : 0.45 + Math.random() * 0.48,
        tintGold: Math.random() < 0.14,
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Keep snow rich yet smooth on phones
      const targetCount = Math.max(60, Math.min(95, Math.floor((width * height) / 4800)));
      if (flakes.length === 0) {
        for (let i = 0; i < targetCount; i++) {
          flakes.push(createFlake(true));
        }
      }
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swayPhase += f.swaySpeed;
        f.y += f.speedY;
        f.x += Math.sin(f.swayPhase) * f.swayAmp;

        if (f.y > height + 12) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x < -12) f.x = width + 10;
        if (f.x > width + 12) f.x = -10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = f.tintGold
          ? "rgba(255, 241, 196, " + f.opacity + ")"
          : "rgba(240, 247, 255, " + f.opacity + ")";
        ctx.fill();
      }

      window.requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    window.requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // 4. SPARKLE BURST & CONFETTI CANVAS EFFECTS
  // --------------------------------------------------------------------------
  const fx = (function () {
    const canvas = document.getElementById("fx-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    let width = 0;
    let height = 0;
    let particles = [];
    let running = false;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    function startLoop() {
      if (running || !ctx) return;
      running = true;
      window.requestAnimationFrame(step);
    }

    function step() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.rotation += p.spin;
        p.life -= p.decay;

        if (p.life <= 0 || p.y > height + 30) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "star") {
          // 4-point Christmas sparkle
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0);
          ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
          ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0);
          ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
          ctx.fill();
        } else {
          // Festive confetti ribbon piece
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        }

        ctx.restore();
      }

      if (particles.length > 0) {
        window.requestAnimationFrame(step);
      } else {
        running = false;
      }
    }

    // Golden & ruby sparkles shooting from the opening gift box
    function burstSparkles(originX, originY) {
      const colors = ["#fff6cf", "#f5cb65", "#ff6b84", "#ffe184", "#ffffff"];
      for (let i = 0; i < 48; i++) {
        const angle = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
        const speed = 3.2 + Math.random() * 6.8;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          gravity: 0.14,
          drag: 0.985,
          size: 4 + Math.random() * 6,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.18,
          life: 1.15,
          decay: 0.016 + Math.random() * 0.012,
          color: colors[i % colors.length],
          shape: "star",
        });
      }
      startLoop();
    }

    // Celebratory Christmas confetti burst for Screen 8 ("His gift")
    function launchConfetti() {
      const colors = ["#f5cb65", "#fff2be", "#e63956", "#ff7c93", "#2ea37c", "#ffffff"];
      // Two side bursts + top shower
      for (let i = 0; i < 95; i++) {
        const fromLeft = i < 32;
        const fromRight = i >= 32 && i < 64;
        const x = fromLeft ? width * 0.14 : fromRight ? width * 0.86 : Math.random() * width;
        const y = fromLeft || fromRight ? height * 0.58 : -12 - Math.random() * 80;
        const vx = fromLeft
          ? 2 + Math.random() * 5.2
          : fromRight
          ? -(2 + Math.random() * 5.2)
          : (Math.random() - 0.5) * 2.4;
        const vy = fromLeft || fromRight ? -(5.5 + Math.random() * 6.5) : 1.5 + Math.random() * 2.8;

        particles.push({
          x: x,
          y: y,
          vx: vx,
          vy: vy,
          gravity: 0.12,
          drag: 0.99,
          size: 6 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.24,
          life: 1.7 + Math.random() * 0.7,
          decay: 0.0085 + Math.random() * 0.005,
          color: colors[i % colors.length],
          shape: i % 5 === 0 ? "star" : "rect",
        });
      }
      startLoop();
    }

    return {
      burstSparkles: burstSparkles,
      launchConfetti: launchConfetti,
    };
  })();

  // --------------------------------------------------------------------------
  // 5. WEB AUDIO API — JINGLE BELLS (FIRST HALF OF CHORUS, ~11.3 SECONDS)
  //    Soft acoustic guitar strums + cute cat meow voices.
  //    Started directly from the gift box tap so it works reliably on iPhone!
  // --------------------------------------------------------------------------
  const musicEngine = (function () {
    let audioCtx = null;

    // Musical note frequencies in Hz
    const NOTE = {
      G2: 98.0,
      B2: 123.47,
      C3: 130.81,
      D3: 146.83,
      E3: 164.81,
      F3: 174.61,
      G3: 196.0,
      A3: 220.0,
      B3: 246.94,
      C4: 261.63,
      D4: 293.66,
      E4: 329.63,
      F4: 349.23,
      G4: 392.0,
      C5: 523.25,
      D5: 587.33,
      E5: 659.25,
      F5: 698.46,
      G5: 783.99,
    };

    // Tempo: 170 BPM => 1 beat = 0.3529s => 32 beats = ~11.3 seconds
    const BPM = 170;
    const BEAT = 60 / BPM;

    // First half of Jingle Bells chorus with a warm resolved C-major ending
    // (beat = start time in beats, dur = note length in beats)
    const MELODY = [
      // "Jingle bells, jingle bells,"
      { beat: 0, dur: 0.85, freq: NOTE.E5 },
      { beat: 1, dur: 0.85, freq: NOTE.E5 },
      { beat: 2, dur: 1.75, freq: NOTE.E5 },
      { beat: 4, dur: 0.85, freq: NOTE.E5 },
      { beat: 5, dur: 0.85, freq: NOTE.E5 },
      { beat: 6, dur: 1.75, freq: NOTE.E5 },
      // "Jingle all the way!"
      { beat: 8, dur: 0.85, freq: NOTE.E5 },
      { beat: 9, dur: 0.85, freq: NOTE.G5 },
      { beat: 10, dur: 1.35, freq: NOTE.C5 },
      { beat: 11.5, dur: 0.45, freq: NOTE.D5 },
      { beat: 12, dur: 3.3, freq: NOTE.E5 },
      // "Oh, what fun it is to ride"
      { beat: 16, dur: 0.85, freq: NOTE.F5 },
      { beat: 17, dur: 0.85, freq: NOTE.F5 },
      { beat: 18, dur: 1.35, freq: NOTE.F5 },
      { beat: 19.5, dur: 0.45, freq: NOTE.F5 },
      { beat: 20, dur: 0.85, freq: NOTE.F5 },
      { beat: 21, dur: 0.85, freq: NOTE.E5 },
      { beat: 22, dur: 0.85, freq: NOTE.E5 },
      { beat: 23, dur: 0.42, freq: NOTE.E5 },
      { beat: 23.5, dur: 0.42, freq: NOTE.E5 },
      // "In a one-horse open sleigh!"
      { beat: 24, dur: 0.85, freq: NOTE.G5 },
      { beat: 25, dur: 0.85, freq: NOTE.G5 },
      { beat: 26, dur: 0.85, freq: NOTE.F5 },
      { beat: 27, dur: 0.85, freq: NOTE.D5 },
      { beat: 28, dur: 3.3, freq: NOTE.C5, harmony: [NOTE.E5, NOTE.G5] },
    ];

    // Soft acoustic guitar chord strums underneath the cats
    const CHORDS = [
      { beat: 0, notes: [NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.12 },
      { beat: 2, notes: [NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.09 },
      { beat: 4, notes: [NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.12 },
      { beat: 6, notes: [NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.09 },
      { beat: 8, notes: [NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.12 },
      { beat: 10, notes: [NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.09 },
      { beat: 12, notes: [NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.12 },
      { beat: 14, notes: [NOTE.G3, NOTE.B3, NOTE.D4], gain: 0.08 },
      { beat: 16, notes: [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.F4], gain: 0.12 },
      { beat: 18, notes: [NOTE.A3, NOTE.C4, NOTE.F4], gain: 0.09 },
      { beat: 20, notes: [NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.12 },
      { beat: 22, notes: [NOTE.G3, NOTE.C4, NOTE.E4], gain: 0.09 },
      { beat: 24, notes: [NOTE.G2, NOTE.D3, NOTE.G3, NOTE.B3, NOTE.F4], gain: 0.12 },
      { beat: 26, notes: [NOTE.G3, NOTE.B3, NOTE.D4, NOTE.F4], gain: 0.09 },
      { beat: 28, notes: [NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4, NOTE.G4], gain: 0.14, slowStrum: true },
    ];

    // Play one soft acoustic guitar string pluck
    function playGuitarString(ctx, dest, freq, startTime, duration, volume) {
      const oscMain = ctx.createOscillator();
      const oscOvertone = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      oscMain.type = "triangle";
      oscMain.frequency.setValueAtTime(freq, startTime);

      oscOvertone.type = "sine";
      oscOvertone.frequency.setValueAtTime(freq * 2, startTime);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.24, startTime);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, startTime);
      filter.frequency.exponentialRampToValueAtTime(520, startTime + Math.min(0.65, duration));

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(volume, startTime + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      oscMain.connect(filter);
      oscOvertone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(dest);

      oscMain.start(startTime);
      oscOvertone.start(startTime);
      oscMain.stop(startTime + duration + 0.04);
      oscOvertone.stop(startTime + duration + 0.04);
    }

    // Play a warm strummed guitar chord
    function playGuitarChord(ctx, dest, chord, startTime) {
      const strumSpacing = chord.slowStrum ? 0.036 : 0.018;
      const sustain = chord.slowStrum ? 1.55 : 0.72;
      const perStringVol = chord.gain / Math.sqrt(chord.notes.length);

      chord.notes.forEach(function (freq, idx) {
        playGuitarString(ctx, dest, freq, startTime + idx * strumSpacing, sustain, perStringVol);
      });
    }

    // Play a cute cat meow-like singing note using a gliding vocal formant filter
    function playMeowNote(ctx, dest, freq, startTime, duration, volume) {
      const oscVoice = ctx.createOscillator();
      const oscSoft = ctx.createOscillator();
      const formant = ctx.createBiquadFilter();
      const bodyWarmth = ctx.createBiquadFilter();
      const voiceGain = ctx.createGain();
      const softGain = ctx.createGain();
      const env = ctx.createGain();

      // Slight kitten-like upward pitch scoop at the start ("m-eow")
      oscVoice.type = "sawtooth";
      oscVoice.frequency.setValueAtTime(freq * 0.955, startTime);
      oscVoice.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.06, duration * 0.25));
      if (duration > 0.45) {
        // Tiny playful droop at the very tail of longer meows
        oscVoice.frequency.setValueAtTime(freq, startTime + duration * 0.72);
        oscVoice.frequency.exponentialRampToValueAtTime(freq * 0.975, startTime + duration);
      }

      oscSoft.type = "triangle";
      oscSoft.frequency.setValueAtTime(freq * 0.96, startTime);
      oscSoft.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.06, duration * 0.25));

      // Sweeping resonant vowel formant mimics a sweet cat "me-ow"
      formant.type = "bandpass";
      formant.Q.setValueAtTime(3.2, startTime);
      const startFormant = Math.max(650, Math.min(1800, freq * 1.45));
      const peakFormant = Math.max(1050, Math.min(2450, freq * 2.5));
      const endFormant = Math.max(700, Math.min(1600, freq * 1.6));
      formant.frequency.setValueAtTime(startFormant, startTime);
      formant.frequency.exponentialRampToValueAtTime(peakFormant, startTime + Math.min(0.09, duration * 0.32));
      formant.frequency.exponentialRampToValueAtTime(endFormant, startTime + duration);

      // Warm lowpass layer keeps the melody clear and gentle
      bodyWarmth.type = "lowpass";
      bodyWarmth.frequency.setValueAtTime(1450, startTime);

      voiceGain.gain.setValueAtTime(0.55, startTime);
      softGain.gain.setValueAtTime(0.45, startTime);

      // Gentle vocal envelope
      const attack = Math.min(0.032, duration * 0.2);
      const releaseStart = Math.max(startTime + attack, startTime + duration - 0.06);
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(volume, startTime + attack);
      env.gain.setValueAtTime(volume * 0.85, releaseStart);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.04);

      oscVoice.connect(formant);
      formant.connect(voiceGain);
      voiceGain.connect(env);

      oscSoft.connect(bodyWarmth);
      bodyWarmth.connect(softGain);
      softGain.connect(env);

      env.connect(dest);

      oscVoice.start(startTime);
      oscSoft.start(startTime);
      oscVoice.stop(startTime + duration + 0.07);
      oscSoft.stop(startTime + duration + 0.07);
    }

    // Soft sleigh-bell shimmer accent on the beat
    function playSoftBell(ctx, dest, startTime) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(2637, startTime); // Delicate high E7 chime
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.025, startTime + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);
      osc.connect(env);
      env.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 0.19);
    }

    // Called synchronously inside the Gift Box tap event (unlocks audio on iPhone!)
    function startJingleBells(leadInSec, callbacks) {
      const totalSongSec = 32 * BEAT; // ~11.29 seconds

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          if (!audioCtx) {
            audioCtx = new AudioCtx();
          }
          if (audioCtx.state === "suspended") {
            audioCtx.resume();
          }

          // Play an inaudible 1-sample buffer immediately to unlock iOS Safari audio
          const unlockBuffer = audioCtx.createBuffer(1, 1, 22050);
          const unlockSource = audioCtx.createBufferSource();
          unlockSource.buffer = unlockBuffer;
          unlockSource.connect(audioCtx.destination);
          unlockSource.start(0);

          // Master soft output gain so audio is warm and pleasant on phone speakers
          const masterGain = audioCtx.createGain();
          masterGain.gain.setValueAtTime(0.82, audioCtx.currentTime);
          masterGain.connect(audioCtx.destination);

          const startAt = audioCtx.currentTime + leadInSec;

          // Schedule guitar chords
          CHORDS.forEach(function (chord) {
            playGuitarChord(audioCtx, masterGain, chord, startAt + chord.beat * BEAT);
          });

          // Schedule gentle sleigh-bell sparkles every 2 beats
          for (let b = 0; b <= 28; b += 2) {
            playSoftBell(audioCtx, masterGain, startAt + b * BEAT);
          }

          // Schedule cute meow melody notes
          MELODY.forEach(function (note) {
            const noteStart = startAt + note.beat * BEAT;
            const noteDur = note.dur * BEAT;
            playMeowNote(audioCtx, masterGain, note.freq, noteStart, noteDur, 0.16);

            // Joyful 3-cat harmony chord on the final "sleigh!"
            if (note.harmony) {
              note.harmony.forEach(function (hFreq) {
                playMeowNote(audioCtx, masterGain, hFreq, noteStart, noteDur, 0.085);
              });
            }
          });
        }
      } catch (err) {
        // Keep the visual concert running smoothly even if a browser blocks audio
      }

      // Sync cat mouth openings with every melody note
      const leadInMs = leadInSec * 1000;
      MELODY.forEach(function (note) {
        const openAtMs = leadInMs + note.beat * BEAT * 1000;
        const closeAtMs = openAtMs + Math.max(90, note.dur * BEAT * 1000 - 45);
        schedule(function () {
          if (callbacks && callbacks.onMouthChange) callbacks.onMouthChange(true);
        }, openAtMs);
        schedule(function () {
          if (callbacks && callbacks.onMouthChange) callbacks.onMouthChange(false);
        }, closeAtMs);
      });

      // Sync lyric lines with the exact beat timestamps from config.js
      CONFIG.SINGING_CATS.lyrics.forEach(function (line) {
        const showAtMs = leadInMs + line.startBeat * BEAT * 1000;
        schedule(function () {
          if (callbacks && callbacks.onLyric) callbacks.onLyric(line.text);
        }, showAtMs);
      });

      // Notify when the half-chorus concert is done (~11.3s + cozy beat)
      schedule(function () {
        if (callbacks && callbacks.onComplete) callbacks.onComplete();
      }, leadInMs + totalSongSec * 1000 + 650);

      return totalSongSec * 1000;
    }

    return {
      startJingleBells: startJingleBells,
    };
  })();

  // --------------------------------------------------------------------------
  // 6. POPULATE ALL TEXT FROM config.js
  // --------------------------------------------------------------------------
  function populateConfigText() {
    document.title = fillText(CONFIG.PAGE_TITLE);

    // Screen 1: Invitation
    document.getElementById("invitation-badge").textContent = fillText(CONFIG.INVITATION.badge);
    document.getElementById("invitation-message").textContent = fillText(CONFIG.INVITATION.message);
    document.getElementById("btn-yes").textContent = fillText(CONFIG.INVITATION.yesButton);
    document.getElementById("btn-no").textContent = fillText(CONFIG.INVITATION.noButton);

    // Screen 2: Gift Box
    document.getElementById("gift-eyebrow").textContent = fillText(CONFIG.GIFT_BOX.eyebrow);
    document.getElementById("gift-tag-text").textContent = fillText(CONFIG.GIFT_BOX.tagText);
    document.getElementById("gift-prompt").textContent = fillText(CONFIG.GIFT_BOX.prompt);
    document.getElementById("gift-sound-hint").textContent = fillText(CONFIG.GIFT_BOX.soundHint);

    // Screen 3: Singing Cats
    document.getElementById("cats-title").textContent = fillText(CONFIG.SINGING_CATS.title);

    // Screen 4: Secret Message
    document.getElementById("secret-eyebrow").textContent = fillText(CONFIG.SECRET_MESSAGE.eyebrow);
    document.getElementById("btn-secret-next").textContent = fillText(CONFIG.SECRET_MESSAGE.nextButton);

    const secretLinesContainer = document.getElementById("secret-lines");
    secretLinesContainer.innerHTML = "";
    CONFIG.SECRET_MESSAGE.lines.forEach(function (lineText) {
      const p = document.createElement("p");
      p.className = "secret-line";
      p.textContent = fillText(lineText);
      secretLinesContainer.appendChild(p);
    });

    // Screen 5: Real Gift Question
    document.getElementById("realgift-eyebrow").textContent = fillText(CONFIG.REAL_GIFT.eyebrow);
    document.getElementById("realgift-question").textContent = fillText(CONFIG.REAL_GIFT.question);
    document.getElementById("btn-realgift").textContent = fillText(CONFIG.REAL_GIFT.button);

    // Screen 6 & 7: Mystery Cards
    document.getElementById("cards-intro").textContent = fillText(CONFIG.MYSTERY_CARDS.intro);
    document.getElementById("cards-status").textContent = fillText(CONFIG.MYSTERY_CARDS.chooseHint);

    // Screen 8: His Gift
    document.getElementById("hisgift-eyebrow").textContent = fillText(CONFIG.HIS_GIFT.eyebrow);
    document.getElementById("hisgift-promise").textContent = fillText(CONFIG.HIS_GIFT.promise);
    document.getElementById("btn-hisgift-next").textContent = fillText(CONFIG.HIS_GIFT.nextButton);

    // Screen 9: Ending
    document.getElementById("ending-headline").textContent = fillText(CONFIG.ENDING.headline);
    document.getElementById("ending-signoff").textContent = fillText(CONFIG.ENDING.signoff);
    document.getElementById("ending-keepsake-label").textContent = fillText(CONFIG.ENDING.keepsakeLabel);
    document.getElementById("ending-screenshot").textContent = fillText(CONFIG.ENDING.screenshotNote);
  }

  // --------------------------------------------------------------------------
  // 7. SCREEN 1 LOGIC: INVITATION (YES GROWS, NO DISAPPEARS AFTER 3 TAPS)
  // --------------------------------------------------------------------------
  function setupInvitation() {
    const btnYes = document.getElementById("btn-yes");
    const btnNo = document.getElementById("btn-no");
    const pleadingEl = document.getElementById("pleading-text");

    btnNo.addEventListener("click", function () {
      state.noTaps += 1;

      // Pick the matching pleading message and open the slot smoothly
      const messages = CONFIG.INVITATION.pleadingMessages;
      const msgIndex = Math.min(state.noTaps - 1, messages.length - 1);
      const pleadingSlot = pleadingEl.parentElement;
      if (pleadingSlot) pleadingSlot.classList.add("has-text");
      pleadingEl.classList.remove("visible");
      // Small reflow so the fade-in animation replays neatly on each tap
      void pleadingEl.offsetWidth;
      pleadingEl.textContent = fillText(messages[msgIndex]);
      pleadingEl.classList.add("visible");

      // Make Yes noticeably bigger on every tap
      btnYes.classList.remove("yes-stage-0", "yes-stage-1", "yes-stage-2", "yes-stage-3");
      const stage = Math.min(state.noTaps, 3);
      btnYes.classList.add("yes-stage-" + stage);

      // Shrink No on taps 1 & 2, and remove it completely after 3 taps
      if (state.noTaps === 1) {
        btnNo.classList.add("shrink-1");
      } else if (state.noTaps === 2) {
        btnNo.classList.remove("shrink-1");
        btnNo.classList.add("shrink-2");
      } else if (state.noTaps >= 3) {
        btnNo.classList.add("vanished");
      }
    });

    btnYes.addEventListener("click", function () {
      showScreen("screen-giftbox");
    });
  }

  // --------------------------------------------------------------------------
  // 8. SCREEN 2 & 3 LOGIC: GIFT BOX LID FLY-OFF + SINGING CATS CONCERT
  // --------------------------------------------------------------------------
  function setupGiftBoxAndCats() {
    const giftBtn = document.getElementById("gift-box-btn");
    const catsStage = document.querySelector(".cats-stage");
    const catUnits = document.querySelectorAll(".cat-unit");
    const lyricsEl = document.getElementById("lyrics-line");
    const progressFill = document.getElementById("song-progress-fill");

    giftBtn.addEventListener("click", function () {
      if (state.giftOpened) return;
      state.giftOpened = true;

      // 1) Launch the gift box lid and burst sparkles right from the box center
      giftBtn.classList.add("opening");
      const rect = giftBtn.getBoundingClientRect();
      fx.burstSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.42);

      // 2) Start Web Audio immediately inside this user tap so it works on iPhone
      const leadInSec = 0.55;
      const songDurationMs = musicEngine.startJingleBells(leadInSec, {
        onMouthChange: function (isOpen) {
          catUnits.forEach(function (cat) {
            cat.classList.toggle("singing-open", isOpen);
          });
        },
        onLyric: function (text) {
          lyricsEl.classList.remove("lyric-pop");
          void lyricsEl.offsetWidth;
          lyricsEl.textContent = text;
          lyricsEl.classList.add("lyric-pop");
        },
        onComplete: function () {
          catUnits.forEach(function (cat) {
            cat.classList.remove("singing-open");
          });
          startSecretMessageScreen();
        },
      });

      // 3) Right after the lid flies off, transition into the 3 jumping cats
      schedule(function () {
        showScreen("screen-cats");
        catsStage.classList.add("cats-entered");

        // Smooth golden progress bar across the ~11.3s mini-concert
        progressFill.style.transition = "none";
        progressFill.style.width = "0%";
        void progressFill.offsetWidth;
        progressFill.style.transition = "width " + Math.round(songDurationMs) + "ms linear";
        progressFill.style.width = "100%";
      }, 480);
    });
  }

  // --------------------------------------------------------------------------
  // 9. SCREEN 4 & 5 LOGIC: SECRET MESSAGE (LINE BY LINE) & REAL GIFT QUESTION
  // --------------------------------------------------------------------------
  function startSecretMessageScreen() {
    showScreen("screen-secret");

    const lines = document.querySelectorAll("#secret-lines .secret-line");
    const nextBtn = document.getElementById("btn-secret-next");
    const delayMs = CONFIG.SECRET_MESSAGE.lineDelayMs;

    // Reveal each romantic line softly, one after another
    lines.forEach(function (lineEl, index) {
      schedule(function () {
        lineEl.classList.add("revealed");
      }, 420 + index * delayMs);
    });

    // Show the Next button after the last line appears
    const totalRevealMs = 420 + (lines.length - 1) * delayMs + 950;
    schedule(function () {
      nextBtn.classList.add("visible");
    }, totalRevealMs);
  }

  function setupMiddleScreens() {
    document.getElementById("btn-secret-next").addEventListener("click", function () {
      showScreen("screen-realgift");
    });

    document.getElementById("btn-realgift").addEventListener("click", function () {
      startMysteryCardsScreen();
    });
  }

  // --------------------------------------------------------------------------
  // 10. SCREEN 6 & 7 LOGIC: SHUFFLED MYSTERY CARDS & TIMED REVEAL
  // --------------------------------------------------------------------------
  function shuffleCopy(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function startMysteryCardsScreen() {
    state.cardLocked = false;
    state.shuffledActivities = shuffleCopy(CONFIG.MYSTERY_CARDS.activities);

    const cardButtons = document.querySelectorAll(".mystery-card");
    const statusEl = document.getElementById("cards-status");
    statusEl.textContent = fillText(CONFIG.MYSTERY_CARDS.chooseHint);
    statusEl.classList.remove("teaser-highlight");

    // Reset all cards and keep front faces completely blank before he chooses
    cardButtons.forEach(function (btn) {
      btn.classList.remove("dealt", "flipped", "chosen", "fade-away", "locked");
      btn.removeAttribute("aria-disabled");
      btn.tabIndex = 0;
      btn.querySelector(".picked-badge").textContent = "";
      btn.querySelector(".activity-icon").textContent = "";
      btn.querySelector(".activity-text").textContent = "";
    });

    showScreen("screen-cards");

    // First let him read the intro, then deal in the 4 face-down cards (1 to 4)
    cardButtons.forEach(function (btn, index) {
      schedule(function () {
        btn.classList.add("dealt");
      }, 550 + index * 110);
    });
  }

  function setupMysteryCards() {
    const cardButtons = document.querySelectorAll(".mystery-card");
    const statusEl = document.getElementById("cards-status");

    cardButtons.forEach(function (cardBtn) {
      cardBtn.addEventListener("click", function () {
        // He can choose only once
        if (state.cardLocked) return;
        state.cardLocked = true;

        const chosenSlot = Number(cardBtn.getAttribute("data-slot"));
        state.chosenActivity = state.shuffledActivities[chosenSlot];

        // Lock every card, fill in the shuffled activities NOW, and flip all 4
        // (Use aria-disabled + .locked instead of native disabled so emojis stay vivid!)
        cardButtons.forEach(function (btn, index) {
          const activity = state.shuffledActivities[index];
          btn.classList.add("locked");
          btn.setAttribute("aria-disabled", "true");
          btn.tabIndex = -1;

          btn.querySelector(".activity-icon").textContent = activity.icon;
          btn.querySelector(".activity-text").textContent = activity.shortLabel;

          if (index === chosenSlot) {
            btn.classList.add("chosen");
            btn.querySelector(".picked-badge").textContent = fillText(CONFIG.MYSTERY_CARDS.pickedLabel);
          }

          btn.classList.add("flipped");
        });

        // Sparkle accent right around his chosen card
        const rect = cardBtn.getBoundingClientRect();
        fx.burstSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);

        statusEl.textContent = "";

        // After ONLY 2 seconds of showing all four activities, fade out the other three
        schedule(function () {
          cardButtons.forEach(function (btn, index) {
            if (index !== chosenSlot) {
              btn.classList.add("fade-away");
            }
          });

          // Show "The others might come true later 😉" for 3 seconds
          statusEl.textContent = fillText(CONFIG.MYSTERY_CARDS.othersFadeText);
          statusEl.classList.add("teaser-highlight");

          schedule(function () {
            showHisGiftScreen();
          }, CONFIG.MYSTERY_CARDS.othersMessageDurationMs);
        }, CONFIG.MYSTERY_CARDS.revealAllDurationMs);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 11. SCREEN 8 & 9 LOGIC: HIS CHOSEN GIFT + CONFETTI + ENDING
  // --------------------------------------------------------------------------
  function showHisGiftScreen() {
    const activity = state.chosenActivity || CONFIG.MYSTERY_CARDS.activities[0];

    document.getElementById("hisgift-icon").textContent = activity.icon;

    // Build "On Christmas night, you chose: {ACTIVITY}" with styled emphasis
    const chosenHeading = document.getElementById("hisgift-chosen-text");
    chosenHeading.textContent = "";
    chosenHeading.appendChild(document.createTextNode(fillText(CONFIG.HIS_GIFT.chosenPrefix) + " "));
    const highlight = document.createElement("span");
    highlight.className = "activity-highlight";
    highlight.textContent = activity.text;
    chosenHeading.appendChild(highlight);

    // Also fill his chosen gift into the final keepsake badge on Screen 9
    document.getElementById("ending-keepsake-activity").textContent = activity.text;

    showScreen("screen-hisgift");

    // Launch joyful Christmas confetti as the chosen card zooms in!
    fx.launchConfetti();
    schedule(function () {
      fx.launchConfetti();
    }, 900);
  }

  function setupEnding() {
    document.getElementById("btn-hisgift-next").addEventListener("click", function () {
      showScreen("screen-ending");
    });
  }

  // --------------------------------------------------------------------------
  // 12. BOOT EVERYTHING ONCE THE DOM IS READY
  // --------------------------------------------------------------------------
  function init() {
    populateConfigText();
    initSnow();
    setupInvitation();
    setupGiftBoxAndCats();
    setupMiddleScreens();
    setupMysteryCards();
    setupEnding();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
