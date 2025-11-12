// ----- crypto helpers -----

function bufToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToBuf(b64) {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export async function generateECDHKeyPair() {
  return await window.crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey"]
  );
}

export async function exportPublicKeyRaw(publicKey) {
  const raw = await window.crypto.subtle.exportKey("raw", publicKey);
  return bufToBase64(raw);
}

export async function importPublicKeyRaw(b64) {
  const raw = base64ToBuf(b64);
  return await window.crypto.subtle.importKey(
    "raw",
    raw,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    []
  );
}

export async function deriveAESGCMKey(privateKey, peerPublicKey) {
  return await window.crypto.subtle.deriveKey(
    { name: "ECDH", public: peerPublicKey },
    privateKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function aesGcmEncrypt(aesKey, plaintext) {
  const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit
  const enc = new TextEncoder().encode(plaintext);
  const cipherBuf = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, aesKey, enc);
  return { iv: bufToBase64(iv.buffer), ciphertext: bufToBase64(cipherBuf) };
}

export async function aesGcmDecrypt(aesKey, iv_b64, ct_b64) {
  const iv = new Uint8Array(base64ToBuf(iv_b64));
  const cipherBuf = base64ToBuf(ct_b64);
  const plainBuf = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, aesKey, cipherBuf);
  return new TextDecoder().decode(plainBuf);
}