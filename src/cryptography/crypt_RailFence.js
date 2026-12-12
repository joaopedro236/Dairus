export default function crypt_RailFence(message){
    try {
        const characters = Array.from(String(message))
        const len = characters.length
        if (len <= 2 ) return characters.join('')
        const rails  = Math.min(10, Math.max(2, Math.floor(len / 2)))
        const fence = Array.from({length:rails}, ()=>[])
        let row = 0
        let direction =1
        for (const char of characters) {
            fence[row].push(char)
            if (row === 0) {
                direction = 1
            }else if (row === rails - 1) {
                direction = -1
            }
            row += direction
        }
        return fence.map((line) => line.join('')).join('')
     } catch (error) {
       throw error
    }
}