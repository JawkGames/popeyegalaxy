export function read(k, f) {
  try {
    return localStorage.getItem('pg.' + k) ?? f;
  } catch {
    return f;
  }
}
export function save(k, v) {
  try {
    localStorage.setItem('pg.' + k, v);
  } catch {}
}
