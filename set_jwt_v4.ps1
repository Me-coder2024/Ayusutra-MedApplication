# Read the private key file
$privateKey = Get-Content "jwt_private_key.pem" -Raw
$privateKey = $privateKey.Trim()

# Save the key to an environment variable first, then use cmd to call convex
$env:TEMP_JWT_KEY = $privateKey

# Use cmd to run the convex command with the environment variable
$result = cmd /c 'npx convex env set JWT_PRIVATE_KEY "%TEMP_JWT_KEY%"' 2>&1

# Clean up the temporary environment variable
$env:TEMP_JWT_KEY = $null

Write-Host $result
Write-Host "JWT_PRIVATE_KEY setting attempt completed"
