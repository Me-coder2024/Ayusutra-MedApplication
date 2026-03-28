import { execSync } from 'child_process';

try {
    const jwtKey = execSync('npx convex env get JWT_PRIVATE_KEY', { encoding: 'utf8' });
    
    console.log('JWT Key Length:', jwtKey.length);
    console.log('First 50 chars:', JSON.stringify(jwtKey.substring(0, 50)));
    console.log('Last 50 chars:', JSON.stringify(jwtKey.substring(jwtKey.length - 50)));
    
    // Check for BOM
    const charCodes = [];
    for (let i = 0; i < Math.min(10, jwtKey.length); i++) {
        charCodes.push(jwtKey.charCodeAt(i));
    }
    console.log('First 10 character codes:', charCodes);
    
    // Check if it starts with the expected format
    console.log('Starts with "-----BEGIN":', jwtKey.startsWith('-----BEGIN'));
    console.log('Starts with BOM + "-----BEGIN":', jwtKey.substring(1).startsWith('-----BEGIN'));
    
} catch (error) {
    console.error('Error:', error.message);
}
