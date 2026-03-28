# Read the private key file content
$privateKeyContent = Get-Content "jwt_private_key.pem" -Raw
$privateKeyContent = $privateKeyContent.Trim()

# Write to a temporary file that convex can read
$tempFile = "temp_key.txt"
$privateKeyContent | Out-File -FilePath $tempFile -Encoding UTF8 -NoNewline

# Use the convex command to read from file
$command = "Get-Content `"$tempFile`" | npx convex env set JWT_PRIVATE_KEY --stdin"
Invoke-Expression $command

# Clean up temp file
Remove-Item $tempFile -ErrorAction SilentlyContinue

Write-Host "JWT_PRIVATE_KEY has been set successfully"
