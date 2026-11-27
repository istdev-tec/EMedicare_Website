export const colors = {
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#7d8c97",
  border: "#c3ccd3",
  borderHover: "#8fa1ad",
  fieldBg: "#f9fbfc",
  accent: "#237a8a",
  accentDark: "#1b6372",
  tint: "#e3f1f3",
};

export const fieldSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: colors.fieldBg,
    borderRadius: "10px",
    transition: "box-shadow 0.15s ease, background-color 0.15s ease",
    "& fieldset": { borderColor: colors.border },
    "&:hover fieldset": { borderColor: colors.borderHover },
    "&.Mui-focused": {
      backgroundColor: "#fff",
      boxShadow: "0 0 0 4px rgba(35, 122, 138, 0.14)",
    },
    "&.Mui-focused fieldset": { borderColor: colors.accent, borderWidth: 1 },
    "&.Mui-focused .field-icon": { color: colors.accent },
  },
  "& .MuiOutlinedInput-input": {
    padding: "14px 14px",
    fontSize: 15,
    color: colors.text,
    "&::placeholder": { color: colors.muted, opacity: 1 },
  },
  "& .field-icon": { color: colors.muted, fontSize: 20 },
};

export const linkSx = {
  "& a": { color: colors.accent, fontWeight: 600, textDecoration: "none" },
  "& a:hover": { textDecoration: "underline" },
};
