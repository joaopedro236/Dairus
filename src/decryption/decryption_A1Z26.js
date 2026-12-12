export default function decrypt_A1Z26(encryptedMessage) {
  try {
    return encryptedMessage.split('-').map((item) => {
      const num = Number(item);
      if (!isNaN(num) && num >= 1 && num <= 26) {
        return String.fromCharCode(num + 96);
      }
      return item;
    }).join('');
  } catch (error) {
    console.error(error);
  }
}