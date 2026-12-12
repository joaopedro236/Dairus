export default function crypt_A1Z26(message) {
    try{
        return message.toLowerCase().split('').map((char) => {
            const code = char.charCodeAt(0)
            if (code >= 97 && code <= 122) {
                return code - 96
            }
            return char
        })
        .join('-')
    }catch (error) {
        console.error(error)
    }
}