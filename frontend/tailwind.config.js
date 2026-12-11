/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {
    colors: {
      paper: { DEFAULT: "#F4EFDF", dark: "#E9E1CC", light: "#FBF8EF" },
      ink: { DEFAULT: "#192B35", soft: "#52616A", faint: "#59676A" },
      vermilion: { DEFAULT: "#B33A28", dark: "#8F2D20", pale: "#F3D8CC" },
      sign: { DEFAULT: "#F2C94C", dark: "#D7A921" },
      rail: { green: "#22664F", blue: "#416E9B", amber: "#B6792C", red: "#B33A28" },
      night: { DEFAULT: "#12232D", panel: "#1B303A", raised: "#243D46", paper: "#D9D5C7" }
    },
    fontFamily: { sans: ['"Zen Kaku Gothic New"', "sans-serif"], display: ['"Dela Gothic One"', "sans-serif"], serif: ['"Shippori Mincho"', "serif"] },
    spacing: { 18: "4.5rem", 22: "5.5rem", 26: "6.5rem" },
    boxShadow: { ticket: "4px 5px 0 #192B35", pressed: "2px 2px 0 #192B35" },
    animation: { "train-in": "train-in 900ms cubic-bezier(.2,.8,.2,1) both", "stamp-in": "stamp-in 380ms cubic-bezier(.2,1.7,.5,1) both", "board-blink": "board-blink 1.8s steps(2,end) infinite", "paper-drift": "paper-drift 7s ease-in-out infinite" },
    keyframes: {
      "train-in": { "0%": { transform: "translateX(-24px)", opacity: "0" }, "100%": { transform: "translateX(0)", opacity: "1" } },
      "stamp-in": { "0%": { transform: "scale(1.45) rotate(-18deg)", opacity: "0" }, "100%": { transform: "scale(1) rotate(-8deg)", opacity: "1" } },
      "board-blink": { "50%": { opacity: ".68" } },
      "paper-drift": { "50%": { backgroundPosition: "3px -4px" } }
    }
  } },
  plugins: []
};
