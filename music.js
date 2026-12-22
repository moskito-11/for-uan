const music = (() => {
  // Each bar has three soft accompaniment notes and six melody slots. Zero is a rest.
  const bars = [
    [55,62,67,  71,0,74, 79,0,78],
    [54,57,62,  76,0,0,  74,0,69],
    [52,59,64,  71,0,74, 76,0,0 ],
    [47,54,62,  74,0,0,  0,71,69],
    [48,55,64,  67,0,71, 72,0,76],
    [47,55,62,  74,0,0,  71,0,67],
    [45,52,60,  69,0,72, 76,0,74],
    [50,57,66,  69,0,0,  0,0,0  ],
    [55,62,67,  71,0,74, 79,0,78],
    [54,57,62,  76,0,0,  74,0,78],
    [52,59,64,  79,0,78, 76,0,71],
    [47,54,62,  74,0,0,  0,0,69 ],
    [48,55,64,  72,0,71, 67,0,64],
    [45,52,60,  69,0,0,  72,0,76],
    [50,57,62,  74,0,72, 69,0,66],
    [43,55,62,  67,0,0,  0,0,0  ]
  ];
  let ctx, current;

  function ring(output, note, at, level) {
    const hz = 440 * 2 ** ((note - 69) / 12);
    // A warm bell with a short, slightly inharmonic attack.
    function tone(frequency, volume, duration) {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(volume, at + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.00001, at + duration);
      oscillator.connect(envelope).connect(output);
      oscillator.start(at);
      oscillator.stop(at + duration);
    }
    tone(hz, level, 2.4);
    tone(hz * 3.012, level * 0.13, 0.53);
  }

  function pause() {
    const song = current;
    if (!song) return;
    current = null;
    clearInterval(song.timer);
    const gain = song.output.gain;
    gain.setValueAtTime(1, ctx.currentTime);
    gain.linearRampToValueAtTime(0, ctx.currentTime + 0.08);
    setTimeout(() => {
      song.output.disconnect();
      if (!current && ctx.state !== 'closed') ctx.suspend().catch(() => {});
    }, 120);
  }

  async function play() {
    if (current) return current.ready;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error('Web Audio unavailable');
    if (!ctx || ctx.state === 'closed') ctx = new Audio();
    const song = current = { output: ctx.createGain() };
    song.ready = ctx.resume().then(() => {
      if (current !== song) return;
      if (ctx.state !== 'running') throw new Error('Audio interrupted');
      song.output.connect(ctx.destination);
      let next = ctx.currentTime + 0.04, tick = 0;
      function schedule() {
        // Keep the beat on the audio clock. Skip missed time after long browser stalls.
        const now = ctx.currentTime;
        if (next < now) next = now + 0.03;
        while (next < now + 0.42) {
          const bar = bars[Math.floor(tick / 6)], beat = tick % 6;
          if (beat % 2 === 0) ring(song.output, bar[beat / 2], next, 0.043);
          if (bar[3 + beat]) ring(song.output, bar[3 + beat], next + 0.012, 0.082);
          next += 0.39;
          tick = (tick + 1) % (6 * bars.length);
        }
      }
      schedule();
      song.timer = setInterval(schedule, 160);
    }).catch(error => {
      if (current === song) pause();
      throw error;
    });
    return song.ready;
  }

  function chime() {
    if (!current?.timer || ctx.state !== 'running') return;
    [79, 86, 91].forEach((note, i) => ring(current.output, note, ctx.currentTime + i * 0.1, 0.042));
  }
  return { play, pause, chime };
})();
