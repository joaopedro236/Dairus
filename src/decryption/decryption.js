import decryption_cesar from './decryption_cesar'
import decryption_AES from './decryption_AES'
import decryption_Xor from './decryption_Xor'
import decryption_Vigenere from './decryption_Vigenere'
import decryption_A1Z26 from './decryption_A1Z26'
import decryption_RailFence from './decryption_RailFence'
export default async function decryptionMessage(message){
    message = await decryption_AES(message.message)
    message = decryption_Xor(message)
    message = decryption_RailFence(message)
    message = decryption_Vigenere(message)
    message = decryption_cesar(message)
    message = decryption_A1Z26(message)
    return { message }
}
