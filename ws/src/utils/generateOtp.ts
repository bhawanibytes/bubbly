import { randomInt } from "crypto"

// Math.random() can be predicted
export default function generateOtp() {
    return String(randomInt(100000, 1000000))
}
