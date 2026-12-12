export default function decryption_Xor(message) {
    try {
        let result = '';
        const key = message.trim().length;
        for (let i = 0; i < message.length; i++) {
            const code = message.charCodeAt(i) ^ key;
            result += String.fromCharCode(code);
        }
        return result;
    } catch (error) {
        console.error(error)
    }
}