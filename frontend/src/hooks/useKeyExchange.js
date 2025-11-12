import {
  generateECDHKeyPair,
  exportPublicKeyRaw,
  importPublicKeyRaw,
  deriveAESGCMKey,
} from "../utils/crypto";

/**
 * Handles the logic for ECDH key exchange.
 * @param {Function} sendRaw - Function to send raw WebSocket messages.
 * @param {Function} sendLog - Function to log system messages to the UI.
 * @param {Object} keyMapRef - Ref to the keyMap state.
 * @param {Object} ourKeyPairRef - Ref to our master key pair.
 * @param {Function} sendEncrypted - Function to send an encrypted message (used for flushing pending messages).
 */
export function useKeyExchange(sendRaw, sendLog, keyMapRef, ourKeyPairRef, sendEncryptedRef) {
  // send our public key to a peer
  async function sendPublicKeyTo(peerUsername) {
    // ensure we have ourKeyPair
    if (!ourKeyPairRef.current) {
      ourKeyPairRef.current = await generateECDHKeyPair();
    }
    const pubB64 = await exportPublicKeyRaw(ourKeyPairRef.current.publicKey);

    // store keypair in keyMap to mark we initiated with this peer
    if (!keyMapRef.current[peerUsername]) keyMapRef.current[peerUsername] = { pendingMsgs: [] };
    keyMapRef.current[peerUsername].ourKeyPair = ourKeyPairRef.current;
    keyMapRef.current[peerUsername].pending = true;

    // Send in server's expected format: To:peer|KEY:<base64>
    sendRaw(`To:${peerUsername}|KEY:${pubB64}`);
    sendLog(`[SENT KEY] to ${peerUsername}`);
  }

  // handle key received from a peer
  async function handleReceivedKey(fromUser, peerPubB64) {
    if (!keyMapRef.current[fromUser]) keyMapRef.current[fromUser] = { pendingMsgs: [] };

    const entry = keyMapRef.current[fromUser];
    const peerPubKey = await importPublicKeyRaw(peerPubB64);

    if (entry.ourKeyPair) {
      const aesKey = await deriveAESGCMKey(entry.ourKeyPair.privateKey, peerPubKey);
      entry.aesKey = aesKey;
      entry.pending = false;
      sendLog(`[KEY ESTABLISHED] with ${fromUser} (initiator) as ${localStorage.getItem("chat_user")}`);
      
      // flush pending msgs
       if (sendEncryptedRef.current) {
        for (const m of entry.pendingMsgs) {
          await realSendEncrypted.current(fromUser, m); 
        }
        entry.pendingMsgs = [];
      }
      return {sendPublicKeyTo, handleReceivedKey};
    }

    // responder: generate our keypair, derive key, send back public key
    const myKp = await generateECDHKeyPair();
    entry.ourKeyPair = myKp;
    const myPubB64 = await exportPublicKeyRaw(myKp.publicKey);

    // derive AES
    const aesKey = await deriveAESGCMKey(myKp.privateKey, peerPubKey);
    entry.aesKey = aesKey;
    entry.pending = false;
    sendLog(`[KEY ESTABLISHED] with ${fromUser} (responder) as ${localStorage.getItem("chat_user")}`);

    // Send our public key back
    sendRaw(`To:${fromUser}|KEY:${myPubB64}`);

    // flush pending msgs if any
    if (entry.pendingMsgs && entry.pendingMsgs.length && sendEncryptedRef.current) {
      for (const m of entry.pendingMsgs) {
        await sendEncryptedRef.current(fromUser, m);
      }
    entry.pendingMsgs = [];
    }
  }

  return { sendPublicKeyTo, handleReceivedKey };
}