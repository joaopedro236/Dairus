import crypt_A1Z26 from "./crypt_A1Z26.js";
import cryptCesar from "./crypt_cesar.js";
import crypt_Vigenere from "./crypt_Vigenere.js";
import crypt_RailFence from "./crypt_RailFence.js";
import crypt_XOR from "./crypt_Xor.js";
import crypt_AES from "./crypt_AES.js";
export default async function cryptMessage(message){
    try {
        message = crypt_A1Z26(message)
        message = cryptCesar(message)
        message = crypt_Vigenere(message)
        message = crypt_RailFence(message)
        message = crypt_XOR(message)
        message = await crypt_AES(message)
        return {'message': message}
    } catch (error) {
        throw error
    }
}
