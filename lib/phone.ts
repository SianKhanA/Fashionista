export function normalizePhone(value: string) {
  const phone = value.replace(/[\s-]/g, "").replace(/^\+?88(?=01)/, "");
  return /^01[3-9]\d{8}$/.test(phone) ? phone : null;
}
