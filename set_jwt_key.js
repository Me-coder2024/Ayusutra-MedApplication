import fs from 'fs';
import { execSync } from 'child_process';

try {
    // Read the private key
    const privateKey = fs.readFileSync('jwt_private_key.pem', 'utf8');
    
    console.log('Setting JWT_PRIVATE_KEY in Convex...');
    console.log('Key length:', privateKey.length);
    console.log('Key starts with:', privateKey.substring(0, 50) + '...');
    
    // Use execSync with proper escaping
    const command = `npx convex env set JWT_PRIVATE_KEY "${privateKey.replace(/"/g, '\\"')}"`;
    
    const result = execSync(command, { 
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe']
    });
    
    console.log('SUCCESS: JWT_PRIVATE_KEY has been set successfully');
    console.log('Result:', result);
    
    // Verify the setting
    const verification = execSync('npx convex env get JWT_PRIVATE_KEY', { 
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe']
    });
    
    console.log('Verification - Key length in Convex:', verification.length);
    console.log('Verification - First line:', verification.split('\n')[0]);
    
} catch (error) {
    console.error('ERROR setting JWT_PRIVATE_KEY:', error.message);
    if (error.stdout) console.error('STDOUT:', error.stdout);
    if (error.stderr) console.error('STDERR:', error.stderr);
}
