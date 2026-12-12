export default function decrypt_RailFence(encryptedMessage) {
  try {
    const characters = Array.from(String(encryptedMessage));
    const len = characters.length;
    if (len <= 2) return characters.join('');

    const rails = Math.min(10, Math.max(2, Math.floor(len / 2)));

    const fence = Array.from({ length: rails }, () => Array(len).fill(null));
    let row = 0;
    let direction = 1;
    let textIndex = 0;

    for (let col = 0; col < len; col++) {
      fence[row][col] = '*';
      if (row === 0) {
        direction = 1;
      } else if (row === rails - 1) {
        direction = -1;
      }
      row += direction;
    }

    for (let r = 0; r < rails; r++) {
      for (let c = 0; c < len; c++) {
        if (fence[r][c] === '*' && textIndex < len) {
          fence[r][c] = characters[textIndex++];
        }
      }
    }

    let result = '';
    row = 0;
    direction = 1;

    for (let col = 0; col < len; col++) {
      result += fence[row][col];
      if (row === 0) {
        direction = 1;
      } else if (row === rails - 1) {
        direction = -1;
      }
      row += direction;
    }

    return result;
  } catch (error) {
    throw error;
  }
}