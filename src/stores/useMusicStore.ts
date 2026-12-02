import { create } from 'zustand';

interface MusicStoreState {
  query: string;
  videoId: string | null;
  isPlaying: boolean;
  playSong: (queryOrUrl: string) => void;
  stopSong: () => void;
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

export const useMusicStore = create<MusicStoreState>((set) => ({
  query: '',
  videoId: null,
  isPlaying: false,

  playSong: (queryOrUrl: string) => {
    const clean = queryOrUrl.trim();
    if (!clean) return;
    const id = extractYouTubeId(clean);
    set({
      query: clean,
      videoId: id,
      isPlaying: true,
    });
  },

  stopSong: () => set({ isPlaying: false }),
}));
