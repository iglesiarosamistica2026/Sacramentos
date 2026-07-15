import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class BcryptService {
    async hash(text: string): Promise<string> {
        return bcrypt.hash(text, 10);
    }

    async compare(text: string, hash: string): Promise<boolean> {
        return bcrypt.compare(text, hash);
    }
}
