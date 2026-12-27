const ARABIC_INDIC_ZERO = 0x0660;
const EASTERN_ARABIC_ZERO = 0x06f0;
const NON_ENGLISH_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;

// Turns Arabic-Indic (٠-٩) and Eastern Arabic (۰-۹) digits into 0-9.
export function toEnglishDigits(value: string) {
  return value.replace(NON_ENGLISH_DIGITS, (digit) => {
    const code = digit.charCodeAt(0);
    const zero =
      code >= EASTERN_ARABIC_ZERO ? EASTERN_ARABIC_ZERO : ARABIC_INDIC_ZERO;
    return String(code - zero);
  });
}
