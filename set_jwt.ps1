# Read the private key as a single string with preserved line breaks
$privateKey = Get-Content "jwt_private_key.pem" -Raw
$privateKey = $privateKey.Trim()

# Use Invoke-Expression to properly handle the command with quotes
$command = "npx convex env set JWT_PRIVATE_KEY `"$privateKey`""
Invoke-Expression $command

Write-Host "JWT_PRIVATE_KEY has been set successfully"
