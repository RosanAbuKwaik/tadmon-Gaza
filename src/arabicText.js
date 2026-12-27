// Turns common spellings of the same Arabic text into one form, for comparing and searching.
// Never save or show the result: it drops letters on purpose.
export function toComparable(text) {
  return text
    .normalize("NFKC") // joined letter shapes, أ typed as two characters, special spaces
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // vowel marks and stretching (tatweel)
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g, "") // hidden characters
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىی]/g, "ي")
    .replace(/ک/g, "ك")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (digit) => digit.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (digit) => digit.charCodeAt(0) - 0x06f0)
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}
