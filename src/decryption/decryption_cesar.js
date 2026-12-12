export default function decryption_cesar(message) {
    try {
        let numberOfCharacters = message.length
        if (numberOfCharacters < 10) {
            numberOfCharacters += 10
        }
        let key = numberOfCharacters % 26
        if (key === 0) key = 1
        return message.replace(/[a-zA-Z]/g, (characters) => {
            const codeBase = characters >= 'a' && characters <= 'z' ? 97 : 65;
            const positionInTheAlphabet = characters.charCodeAt(0) - codeBase;
            const newPosition = (positionInTheAlphabet - key + 26) % 26;
            return String.fromCharCode(codeBase + newPosition);
        });
    } catch (error) {
        throw error
    }
}