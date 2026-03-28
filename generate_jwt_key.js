import crypto from 'crypto';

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

console.log(privateKey);
