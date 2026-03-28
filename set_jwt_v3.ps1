# Read the private key file
$privateKey = Get-Content "jwt_private_key.pem" -Raw
$privateKey = $privateKey.Trim()

# Escape the private key for safe command line usage
$escapedKey = $privateKey.Replace('"', '\"')

# Set the environment variable using the npx convex command
$process = Start-Process -FilePath "npx" -ArgumentList @("convex", "env", "set", "JWT_PRIVATE_KEY", $escapedKey) -NoNewWindow -Wait -PassThru

if ($process.ExitCode -eq 0) {
    Write-Host "JWT_PRIVATE_KEY has been set successfully"
} else {
    Write-Host "Error setting JWT_PRIVATE_KEY. Exit code: $($process.ExitCode)"
}
