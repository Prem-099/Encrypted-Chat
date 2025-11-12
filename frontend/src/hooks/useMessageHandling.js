import { aesGcmEncrypt, aesGcmDecrypt } from "../utils/crypto";

/**
 * Handles sending encrypted messages and processing incoming messages.
 * @param {Function} sendRaw - Function to send raw WebSocket messages.
 * @param {Function} sendLog - Function to log system messages to the UI.
 * @param {Function} append - Function to append decrypted messages to the UI log.
 * @param {Object} keyMapRef - Ref to the keyMap state.
 * @param {Function} setUsers - Function to update the list of online users.
 * @param {Function} sendPublicKeyTo - Function to initiate key exchange.
 * @param {Function} handleReceivedKey - Function to process incoming public keys.
 * @param {string} localUsername - The current user's username.
 */
export function useMessageHandling(
  sendRaw,
  sendLog,
  append,
  keyMapRef,
  setUsers,
  sendPublicKeyTo,
  handleReceivedKey,
  localUsername
) {
  // ----- sending encrypted message -----
  async function sendEncrypted(peerUsername, plainText) {
    if (!keyMapRef.current[peerUsername] || !keyMapRef.current[peerUsername].aesKey) {
      // start key exchange if not started
      sendLog(`[SYSTEM] No shared key with ${peerUsername}. Initiating key exchange and queuing message...`);
      if (!keyMapRef.current[peerUsername] || !keyMapRef.current[peerUsername].ourKeyPair) {
        await sendPublicKeyTo(peerUsername);
      }
      // queue the message
      if (!keyMapRef.current[peerUsername]) keyMapRef.current[peerUsername] = { pendingMsgs: [] };
      keyMapRef.current[peerUsername].pendingMsgs.push(plainText);
      return;
    }
    const aesKey = keyMapRef.current[peerUsername].aesKey;
    const { iv, ciphertext } = await aesGcmEncrypt(aesKey, plainText);
    // Format: TO:peer|ENC:<iv_b64>:<ciphertext_b64>
    sendRaw(`To:${peerUsername}|ENC:${iv}:${ciphertext}`);
    append(`You -> ${peerUsername}: ${plainText}`);
  }

  // ----- handling incoming text from server -----
  async function handleIncoming(raw) {
    // Handle JSON messages (e.g., user list updates)
    try {
      const obj = JSON.parse(raw);
      if (obj.type === "users") {
        setUsers(obj.users);
        return;
      }
    } catch (err) {
      // Not a JSON message, continue with the plain text flow
    }

    // Detecting offline systems
    if (raw.startsWith("SERVER:") && raw.includes("went offline")) {
      const peerUser = raw.split(" ")[1];
      delete keyMapRef.current[peerUser];
      sendLog(`[SYSTEM] Cleared keys for ${peerUser} which went offline.`);
      return;
    }

    // server forwards: "alice: payload"
    // parse first colon
    const idx = raw.indexOf(":");
    if (idx === -1) {
      append(`[RAW] ${raw}`);
      return;
    }
    const sender = raw.slice(0, idx).trim();
    let payload = raw.slice(idx + 1).trim();

    // payload types: KEY:<b64> OR ENC:<iv>:<ct> OR SYSTEM messages
    if (payload.startsWith("KEY:")) {
      const keyB64 = payload.slice(4);
      sendLog(`[RECV KEY] from ${sender} as ${localUsername}`);
      try {
        await handleReceivedKey(sender, keyB64);
      } catch (e) {
        console.error(e);
        sendLog(`[ERROR] handling KEY from ${sender}`);
      }
      return;
    }

    if (payload.startsWith("ENC:")) {
      const rest = payload.slice(4);
      const parts = rest.split(":");
      if (parts.length < 2) {
        sendLog(`[MALFORMED ENC] from ${sender}`);
        return;
      }
      const iv_b64 = parts[0];
      // ciphertext might contain ":" if encoded; we join rest
      const ct_b64 = parts.slice(1).join(":");
      const entry = keyMapRef.current[sender];
      if (!entry || !entry.aesKey) {
        sendLog(`[ENC MSG] from ${sender} but no key — requesting key exchange`);
        await sendPublicKeyTo(sender); // Request key exchange to establish shared secret
        // Note: The message is dropped here, and the sender is expected to re-send once the key is established.
        return;
      }
      try {
        const plaintext = await aesGcmDecrypt(entry.aesKey, iv_b64, ct_b64);
        append(`${sender} -> ${plaintext}`);
      } catch (e) {
        console.error(e);
        sendLog(`[DECRYPT FAIL] message from ${sender}`);
      }
      return;
    }

    // System or plain messages
    append(`${sender}: ${payload}`);
  }

  return { sendEncrypted, handleIncoming };
}