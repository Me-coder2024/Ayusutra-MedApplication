# Read the private key content
$privateKeyContent = Get-Content "jwt_private_key.pem" -Raw
$privateKeyContent = $privateKeyContent.Trim()

# Write it to a temporary .env file that convex can import
$envContent = "JWT_PRIVATE_KEY=`"$privateKeyContent`""
$envContent | Out-File -FilePath "temp.env" -Encoding UTF8 -NoNewline

Write-Host "Created temp.env file with JWT_PRIVATE_KEY"
Write-Host "Now manually run: npx convex env set --env-file temp.env"
