/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "on-surface": "#191c1e",
        "on-error": "#ffffff",
        "on-primary-fixed-variant": "#004882",
        "surface-container-highest": "#e1e2e5",
        "on-primary-container": "#001e2c",
        "primary-fixed-variant": "#004882",
        "on-tertiary-container": "#001e2c",
        "primary-container": "#c3e8ff",
        "on-secondary-container": "#00210f",
        "outline": "#71787e",
        "surface-variant": "#dee3eb",
        "on-surface-variant": "#42474e",
        "secondary-container": "#9af6b8",
        "error": "#ba1a1a",
        "on-primary": "#ffffff",
        "primary": "#003461", // Using user's blue from image
        "surface": "#f8f9ff",
        "on-secondary": "#ffffff",
        "secondary": "#006d3d",
        "error-container": "#ffdad6",
        "outline-variant": "#c2c7cf",
        "on-error-container": "#410002",
        "tertiary": "#00658e"
      }
    },
  },
  plugins: [],
}
