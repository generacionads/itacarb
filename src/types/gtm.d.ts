interface Window {
  dataLayer?: Record<string, unknown>[];
  /** Medición para fragmentos `.itc` de los posts: solo emite si se aceptaron las cookies. */
  itcTrack?: (event: string, params?: Record<string, unknown>) => void;
}
