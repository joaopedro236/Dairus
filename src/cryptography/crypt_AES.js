
function decodeBase64(value) {
    return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

function encodeBase64(value) {
    let binary = "";
    for (const byte of value) binary += String.fromCharCode(byte);
    return btoa(binary);
}

export default async function crypt_AES(message) {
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
        ["encrypt"]
    );

    const iv = crypto.getRandomValues(
        new Uint8Array(12)
    );

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        new TextEncoder().encode(message)
    );

    return {
        message: encodeBase64(new Uint8Array(encrypted)),
        iv: encodeBase64(iv)
    };
}
