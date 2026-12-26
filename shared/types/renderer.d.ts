declare global {
  interface LocalMusicItem {
    id: string;
    path: string;
    dir: string;
    title: string;
    size: number;
    format: string;
    duration?: number;
    createdTime?: number;
  }
}

export {};
