export default function crypt_Vigenere(message) {
    try {
        const onlyLetters = message.replace(/[^a-zA-Z]/g, "");
        if (onlyLetters.length === 0) return message;

        const key = String(onlyLetters.length);
        let result = "";
        let keyIndex = 0;

        for (let i = 0; i < message.length; i++) {
            const char = message[i];
            const code = char.charCodeAt(0);

            if (code >= 65 && code <= 90) {
                const shift = Number(key[keyIndex % key.length]);
                result += String.fromCharCode(((code - 65 + shift) % 26) + 65);
                keyIndex++;
            } else if (code >= 97 && code <= 122) {
                const shift = Number(key[keyIndex % key.length]);
                result += String.fromCharCode(((code - 97 + shift) % 26) + 97);
                keyIndex++;
            } else {
                result += char;
            }
        }

        return result;
    } catch (error) {
        console.error(error)
    }

}