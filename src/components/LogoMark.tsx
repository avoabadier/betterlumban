/** BetterLumban mark: a burda needle whose thread becomes Lake Caliraya, with a flag-style sun. */
const PATH =
  'M31 3 C35 3 36.3 8 36.1 15 L33.6 62 L31 70.5 L28.4 62 L25.9 15 C25.7 8 27 3 31 3 Z M31 8.5 C29.5 8.5 29.1 11.5 29.2 15 L29.7 24 C29.9 26.6 32.1 26.6 32.3 24 L32.8 15 C32.9 11.5 32.5 8.5 31 8.5 Z M39.7 39.4 C51.6 40 60.6 49 61.6 60.4 C53.6 58.6 45.6 61.4 38.6 65 Z M64.21 57.12 L88.56 52.28 L90.97 48.69 L87.16 46.65 L63.39 53.82 Z M64.59 60.83 L83.87 60.04 L85.74 58.30 L83.62 56.85 L64.45 59.03 Z M62.70 52.02 L80.65 44.94 L81.84 42.67 L79.37 42.01 L61.98 50.37 Z M58.51 44.83 L77.46 28.79 L77.82 24.49 L73.51 24.55 L56.19 42.34 Z M60.64 47.89 L77.12 37.86 L77.91 35.42 L75.36 35.19 L59.65 46.39 Z M54.71 41.10 L66.98 26.21 L66.92 23.65 L64.44 24.26 L53.28 40.00 Z M47.56 36.85 L56.37 13.63 L54.60 9.69 L50.85 11.84 L44.33 35.80 Z M50.91 38.49 L60.46 21.73 L59.97 19.21 L57.62 20.25 L49.31 37.66 Z M42.43 35.42 L45.94 16.45 L44.65 14.24 L42.78 15.98 L40.65 35.16 Z M23.6 17.6 C9 25 2.6 48 8.6 63.6 C14.4 78 31 80 48 73.4 C62 67.8 75 64.6 92.5 70 C78 70.6 68.4 73.6 57 78.4 C37 86.8 14 85.4 6 67 C-1.4 48 6 21.6 23.6 17.6 Z M39 89.6 C49 89.4 56 86.6 63 83.4 C71 79.8 78 79 86 81 C79 82.4 73 85 66 88.4 C57 92.8 47 93.4 39 89.6 Z'

/** Drawn in the current text colour. Decorative, since the name always sits beside it. */
export default function LogoMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" style={{ display: 'block', flex: 'none' }}>
      <path fill="currentColor" fillRule="evenodd" d={PATH} />
    </svg>
  )
}
