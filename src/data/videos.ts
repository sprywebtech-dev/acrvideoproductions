/**
 * src/data/videos.ts
 * ---------------------------------------------------------------------------
 * YouTube videos embedded on the site.
 *
 * `id` is the part after "watch?v=" in the YouTube URL.
 * `uploadDate` and `duration` (ISO 8601, e.g. PT1M28S = 1 min 28 sec) are
 * required by Google for VideoObject schema. Copy them from the YouTube page.
 * `start` (optional) = seconds into the video to start playback.
 *
 * Use with: <YouTube video={VIDEOS.intro} />
 * ---------------------------------------------------------------------------
 */
export type Video = {
  id: string;
  title: string;
  description: string;
  uploadDate: string;
  duration: string;
  start?: number;
};

export const VIDEOS = {
  /** ACR introduction / expansion announcement (88 seconds). */
  intro: {
    id: 'tiXalL1x_bQ',
    title: 'ACR Productions Introduces New Expansion to Mexico and Latin America',
    description:
      'ACR Video Productions, a legal video production company creating day in the life videos and settlement documentaries for personal injury attorneys, announces its expansion to Mexico and Latin America.',
    uploadDate: '2024-05-30T06:08:30-07:00',
    duration: 'PT1M28S',
  },
  /** Sample settlement documentary (10 min 31 sec). */
  sample: {
    id: 'rQmkjRga2Gc',
    title: 'Sample Day in the Life Settlement Documentary',
    description:
      'A sample day in the life settlement documentary produced by ACR Video Productions, showing how a client’s injuries affect daily life, care needs and family.',
    uploadDate: '2021-06-11T07:17:54-07:00',
    duration: 'PT10M31S',
  },
} satisfies Record<string, Video>;
