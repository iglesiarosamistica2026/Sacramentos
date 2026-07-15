const crypto = require("crypto");

const password = process.argv[2];
if (!password) {
    console.log('Uso: node tools/encrypt.js ""');
    process.exit(1);
}

const key = crypto.randomBytes(32);
const iv = crypto.randomBytes(12);

const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const ciphertext = Buffer.concat([cipher.update(password, "utf8"), cipher.final()]);
const tag = cipher.getAuthTag();

const packed = Buffer.concat([iv, tag, ciphertext]);

console.log("\n==== COPIA ESTO EN TU .env ====\n");
console.log("P12_PASSWORD_ENC=" + packed.toString("base64"));

console.log("\n==== GUARDA ESTO COMO SECRETO EN EL SERVIDOR ====\n");
console.log("P12_PASSWORD_KEY=" + key.toString("base64"));
console.log("");
