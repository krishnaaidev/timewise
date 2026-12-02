import { Platform } from 'react-native';

export type SoundEffectType = 'complete' | 'tick' | 'alert' | 'xp' | 'click';
export type AmbientSoundType =
  | 'none'
  | 'lofi_rain'
  | 'bollywood_lofi'
  | 'hollywood_chill'
  | 'tollywood_lofi'
  | 'kollywood_chill'
  | 'punjabi_chill'
  | 'anime_lofi'
  | 'classical_piano'
  | 'rain'
  | 'white_noise'
  | 'lofi'
  | 'library';

const CHORD_PROGRESSIONS: Record<string, { chords: number[][]; tempoMs: number; wave: OscillatorType; withRain?: boolean }> = {
  lofi_rain: {
    chords: [[261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 392.0], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 349.23]],
    tempoMs: 2400,
    wave: 'sine',
    withRain: true,
  },
  bollywood_lofi: {
    // Yaman / Kalyani inspired warm progressions
    chords: [[261.63, 329.63, 392.0, 493.88], [293.66, 369.99, 440.0, 523.25], [246.94, 293.66, 369.99, 440.0], [220.0, 261.63, 329.63, 392.0]],
    tempoMs: 2600,
    wave: 'triangle',
    withRain: true,
  },
  hollywood_chill: {
    chords: [[174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 392.0], [164.81, 196.0, 246.94, 293.66], [220.0, 261.63, 329.63, 392.0]],
    tempoMs: 2800,
    wave: 'sine',
  },
  tollywood_lofi: {
    // Mohanam / pentatonic warm Tollywood instrumental
    chords: [[261.63, 293.66, 329.63, 392.0], [220.0, 261.63, 293.66, 392.0], [196.0, 261.63, 329.63, 440.0], [220.0, 293.66, 329.63, 392.0]],
    tempoMs: 2400,
    wave: 'sine',
    withRain: true,
  },
  kollywood_chill: {
    // Soulful Tamil minor-9 progression
    chords: [[220.0, 261.63, 329.63, 493.88], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 392.0], [164.81, 196.0, 246.94, 329.63]],
    tempoMs: 2500,
    wave: 'triangle',
  },
  punjabi_chill: {
    chords: [[146.83, 220.0, 261.63, 349.23], [174.61, 220.0, 293.66, 349.23], [130.81, 196.0, 261.63, 329.63], [164.81, 220.0, 293.66, 392.0]],
    tempoMs: 2200,
    wave: 'triangle',
  },
  anime_lofi: {
    // Japanese jazz-hop ii-V-I-vi
    chords: [[293.66, 349.23, 440.0, 523.25], [196.0, 246.94, 329.63, 349.23], [261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 440.0]],
    tempoMs: 2100,
    wave: 'sine',
    withRain: true,
  },
  classical_piano: {
    chords: [[261.63, 329.63, 392.0, 523.25], [246.94, 293.66, 392.0, 493.88], [220.0, 261.63, 329.63, 440.0], [174.61, 220.0, 261.63, 349.23]],
    tempoMs: 2000,
    wave: 'sine',
  },
  lofi: {
    chords: [[261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 392.0]],
    tempoMs: 2400,
    wave: 'sine',
  },
};

class SoundAndHapticsService {
  private audioCtx: any = null;
  private ambientNode: any = null;
  private ambientGain: any = null;
  private musicTimer: any = null;
  private musicMasterGain: any = null;
  private ambientVolume: number = 0.5;

  private getAudioContext(): any {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  async triggerHaptic(style: 'light' | 'medium' | 'heavy' | 'success' = 'light') {
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        const ms = style === 'heavy' ? 40 : style === 'success' ? [20, 40, 20] : 15;
        try {
          navigator.vibrate(ms as any);
        } catch {
          // Ignore
        }
      }
      return;
    }

    try {
      const Haptics = await import('expo-haptics');
      if (style === 'success') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (style === 'heavy') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else if (style === 'medium') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
      // Ignore on unsupported devices
    }
  }

  playEffect(type: SoundEffectType) {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'complete' || type === 'xp') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.12); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.24); // G5
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (type === 'alert') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      }
    } catch {
      // Ignore audio failures
    }
  }

  setAmbientVolume(volume: number) {
    this.ambientVolume = Math.max(0, Math.min(1, volume));
    if (this.ambientGain && this.audioCtx) {
      this.ambientGain.gain.setTargetAtTime(0.09 * this.ambientVolume, this.audioCtx.currentTime, 0.08);
    }
    if (this.musicMasterGain && this.audioCtx) {
      this.musicMasterGain.gain.setTargetAtTime(0.14 * this.ambientVolume, this.audioCtx.currentTime, 0.08);
    }
  }

  getAmbientVolume(): number {
    return this.ambientVolume;
  }

  startAmbient(type: AmbientSoundType) {
    this.stopAmbient();
    if (type === 'none') return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const musicSpec = CHORD_PROGRESSIONS[type];
      const needsNoiseBed = !musicSpec || musicSpec.withRain;

      if (needsNoiseBed) {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (type === 'rain' || type === 'library' || musicSpec?.withRain) {
            data[i] = (lastOut + 0.04 * white) / 1.04;
            lastOut = data[i];
            data[i] *= 2.4;
          } else {
            data[i] = white * 0.25;
          }
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = musicSpec?.withRain ? 750 : type === 'rain' ? 950 : 1800;

        const gain = ctx.createGain();
        gain.gain.value = (musicSpec?.withRain ? 0.045 : 0.09) * this.ambientVolume;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();

        this.ambientNode = noise;
        this.ambientGain = gain;
      }

      if (musicSpec) {
        const master = ctx.createGain();
        master.gain.value = 0.14 * this.ambientVolume;

        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 1100;
        master.connect(lpf);
        lpf.connect(ctx.destination);
        this.musicMasterGain = master;

        let step = 0;
        const playStep = () => {
          if (!this.musicMasterGain) return;
          const now = ctx.currentTime;
          const chord = musicSpec.chords[step % musicSpec.chords.length];
          const dur = musicSpec.tempoMs / 1000;

          chord.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const noteGain = ctx.createGain();
            osc.type = musicSpec.wave;
            osc.frequency.setValueAtTime(freq, now + idx * 0.06);

            noteGain.gain.setValueAtTime(0.0001, now + idx * 0.06);
            noteGain.gain.linearRampToValueAtTime(0.18 / chord.length, now + idx * 0.06 + 0.18);
            noteGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

            osc.connect(noteGain);
            noteGain.connect(master);
            osc.start(now + idx * 0.06);
            osc.stop(now + dur + 0.05);
          });

          step += 1;
        };

        playStep();
        this.musicTimer = setInterval(playStep, musicSpec.tempoMs);
      }
    } catch {
      // Ignore
    }
  }

  stopAmbient() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicMasterGain) {
      try {
        this.musicMasterGain.disconnect();
      } catch {
        // Ignore
      }
      this.musicMasterGain = null;
    }
    if (this.ambientNode) {
      try {
        this.ambientNode.stop();
        this.ambientNode.disconnect();
      } catch {
        // Ignore
      }
      this.ambientNode = null;
      this.ambientGain = null;
    }
  }
}

export const soundService = new SoundAndHapticsService();
