import crypto from 'crypto';
import fs from 'fs';
import { execSync } from 'child_process';

// Generate a 2048-bit RSA key pair in PKCS#8 format
const { privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem'
  },
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  }
});

console.log('Generated new JWT private key...');

// Write the key without BOM
fs.writeFileSync('jwt_private_key_final.pem', privateKey, 'utf8');

console.log('Key written to jwt_private_key_final.pem');

// Set it in Convex
try {
    const command = `npx convex env set JWT_PRIVATE_KEY "${privateKey.replace(/"/g, '\\"')}"`;
    const result = execSync(command, { encoding: 'utf8' });
    
    console.log('SUCCESS: JWT_PRIVATE_KEY set in Convex');
    console.log('Key length:', privateKey.length);
    console.log('Key starts with:', privateKey.substring(0, 30) + '...');
    
} catch (error) {
    console.error('Error setting JWT key:', error.message);
}
