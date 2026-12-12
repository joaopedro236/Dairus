
function decodeBase64(value) {
    return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

export default async function decryption_AES(encryptedMessage) {
    const encodedKey = import.meta.env.VITE_CHAT_ENCRYPTION_KEY;
    if (!encodedKey) {
        throw new Error("A variável VITE_CHAT_ENCRYPTION_KEY não está configurada.");
    }
    const keyBytes = decodeBase64(encodedKey);

    if (keyBytes.length !== 32) {
        throw new Error("A chave AES precisa ter 32 bytes");
    }

    const key = await crypto.subtle.importKey(
        "raw",
        keyBytes,
        { name: "AES-GCM" },
        false,
        ["decrypt"]
    );

    const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: decodeBase64(encryptedMessage.iv) },
        key,
        decodeBase64(encryptedMessage.message)
    );

    return new TextDecoder().decode(decrypted);
}
