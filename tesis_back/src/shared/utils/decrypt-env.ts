import * as crypto from 'crypto';

export function decryptEnv(encB64: string, keyB64: string): string {
    const raw = Buffer.from(encB64, 'base64');
    const key = Buffer.from(keyB64, 'base64');

    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const ciphertext = raw.subarray(28);

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);

    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}
