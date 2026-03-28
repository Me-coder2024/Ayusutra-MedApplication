# Read the private key content
$privateKeyContent = Get-Content "jwt_private_key.pem" -Raw
$privateKeyContent = $privateKeyContent.Trim()

Write-Host "Setting JWT_PRIVATE_KEY via stdin method..."

# Create a script that pipes the content to convex env set
$scriptContent = @"
echo '$($privateKeyContent -replace "'", "''")' | npx convex env set JWT_PRIVATE_KEY
"@

# Execute using cmd to handle the pipe properly
$result = cmd /c $scriptContent

if ($LASTEXITCODE -eq 0) {
    Write-Host "SUCCESS: JWT_PRIVATE_KEY has been set successfully in Convex"
} else {
    Write-Host "ERROR: Failed to set JWT_PRIVATE_KEY. Exit code: $LASTEXITCODE"
    Write-Host "Output: $result"
}
