import { execSync } from 'child_process';
import fs from 'fs';

try {
    // Get current JWT key
    const currentKey = execSync('npx convex env get JWT_PRIVATE_KEY', { encoding: 'utf8' });
    
    console.log('Current key starts with BOM:', currentKey.charCodeAt(0) === 65279);
    
    // Remove BOM character if present
    const cleanKey = currentKey.charCodeAt(0) === 65279 ? currentKey.substring(1) : currentKey;
    
    console.log('Clean key starts with "-----BEGIN":', cleanKey.startsWith('-----BEGIN'));
    console.log('Clean key length:', cleanKey.length);
    
    // Save the clean key to a temporary file
    fs.writeFileSync('jwt_clean.pem', cleanKey, 'utf8');
    
    console.log('Clean key saved to jwt_clean.pem');
    console.log('');
    console.log('To fix the issue, you need to:');
    console.log('1. Go to: https://dashboard.convex.dev/d/famous-ostrich-180');
    console.log('2. Navigate to Settings → Environment Variables');
    console.log('3. Click Edit on JWT_PRIVATE_KEY');
    console.log('4. Replace the current value with the content from jwt_clean.pem');
    console.log('5. Save the changes');
    console.log('');
    console.log('Or copy this clean key:');
    console.log('---START KEY---');
    console.log(cleanKey.trim());
    console.log('---END KEY---');
    
} catch (error) {
    console.error('Error:', error.message);
}
