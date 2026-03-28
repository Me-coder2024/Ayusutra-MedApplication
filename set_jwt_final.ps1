# Read the private key content  
$privateKey = Get-Content "jwt_private_key.pem" -Raw
$privateKey = $privateKey.Trim()

# Create the NAME=value format and run the command
& npx convex env set "JWT_PRIVATE_KEY=$privateKey"

if ($LASTEXITCODE -eq 0) {
    Write-Host "SUCCESS: JWT_PRIVATE_KEY has been set successfully in Convex"
} else {
    Write-Host "ERROR: Failed to set JWT_PRIVATE_KEY. Exit code: $LASTEXITCODE"
}
