/** Colour tokens used across the app.
 *  fed     = teal   -> everything "federated" (the clinics learning together)
 *  central = amber  -> everything "centralized" (records pooled in one place)
 *  loss    = rose   -> loss / errors
 *  azure   = blue   -> help text
 */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1B2447", soft: "#4A5577", faint: "#8791AE" },
        paper: "#F3F5F9",
        line: "#E0E5EE",
        fed: { DEFAULT: "#0E8F7E", dark: "#0A6E61", light: "#DDF3EF" },
        central: { DEFAULT: "#D98A1C", light: "#FBEFD9" },
        loss: { DEFAULT: "#C8405B", light: "#F9E1E6" },
        azure: { DEFAULT: "#2F80C9", light: "#E6F1FB" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(27,36,71,.05), 0 10px 28px -14px rgba(27,36,71,.20)",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
