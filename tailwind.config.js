/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    theme: {
      extend: {
        fontFamily: {
          switzer: ["SwitzerRegular"],
          switzerMedium: ["SwitzerMedium"],
          switzerSemi: ["SwitzerSemi"],
          switzerBold: ["SwitzerBold"],
        },
      },
    },
  },
    plugins: [],
  };
