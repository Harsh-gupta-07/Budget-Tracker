export const ICONS = [
  "basket", "bulb", "car", "fork-knife", "play", "bag", "piggy-bank", "home",
  "dumbbell", "eduCap", "health", "creditCard", "dollar", "gift", "paw",
  "child", "plane", "wifi", "phone", "dots",
];

export const MAX_AMOUNT = 1_000_000;

export const PASSWORD_RULES = [
  { test: (p) => p.length >= 8, label: "At least 8 characters" },
  { test: (p) => /[a-z]/.test(p), label: "A lowercase letter" },
  { test: (p) => /[A-Z]/.test(p), label: "An uppercase letter" },
  { test: (p) => /[0-9]/.test(p), label: "A number" },
];

export const isValidEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
