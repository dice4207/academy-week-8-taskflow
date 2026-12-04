const secret = process.env.JWT_SECRET;
if (!secret || Buffer.byteLength(secret) < 32) throw new Error('Set a random JWT_SECRET of at least 32 bytes.');
export const authConfig = { secret, issuer: 'taskflow-academy', audience: 'taskflow-client' };
