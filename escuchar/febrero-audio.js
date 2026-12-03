const volume = document.querySelector('#febrero-volume');
const AudioEngine = window.AudioContext || window.webkitAudioContext;

if (AudioEngine && volume) {
  const context = new AudioEngine();
  const gain = context.createGain();
  gain.gain.value = Number(volume.value) / 100;
  gain.connect(context.destination);

  const resume = () => {
    if (context.state !== 'running') context.resume().catch(() => {});
  };
  const stopListening = () => {
    document.removeEventListener('click', resume);
    document.removeEventListener('pointerup', resume);
    document.removeEventListener('keydown', resume);
  };

  document.addEventListener('click', resume);
  document.addEventListener('pointerup', resume);
  document.addEventListener('keydown', resume);
  context.addEventListener('statechange', () => {
    if (context.state === 'running') stopListening();
  });
  resume();

  fetch('/assets/febrero-loop.mp3')
    .then((response) => {
      if (!response.ok) throw new Error('Audio no disponible');
      return response.arrayBuffer();
    })
    .then((bytes) => context.decodeAudioData(bytes))
    .then((buffer) => {
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start();
      volume.closest('.anniversary-volume').hidden = false;
    })
    .catch(() => {
      stopListening();
      context.close().catch(() => {});
    });

  volume.addEventListener('input', () => {
    gain.gain.setTargetAtTime(Number(volume.value) / 100, context.currentTime, .02);
  });
}
