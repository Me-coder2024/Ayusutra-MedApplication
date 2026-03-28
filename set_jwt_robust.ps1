# Read the private key content properly handling line breaks
$privateKeyContent = Get-Content "jwt_private_key.pem" -Raw
$privateKeyContent = $privateKeyContent.Trim()

# Remove any extra whitespace and normalize line endings
$privateKeyContent = $privateKeyContent -replace "`r`n", "`n" -replace "`r", "`n"

# Display first few characters for verification
Write-Host "Setting JWT_PRIVATE_KEY (first 50 chars): $($privateKeyContent.Substring(0, [Math]::Min(50, $privateKeyContent.Length)))..."

# Set the environment variable using npx convex env set with proper quoting
try {
    # Use a temporary file approach to avoid command line escaping issues
    $tempFile = [System.IO.Path]::GetTempFileName()
    $privateKeyContent | Out-File -FilePath $tempFile -Encoding UTF8 -NoNewline
    
    # Use the temp file content with convex env set
    $result = & npx convex env set "JWT_PRIVATE_KEY" "$privateKeyContent"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "SUCCESS: JWT_PRIVATE_KEY has been set successfully in Convex"
        
        # Verify by getting the first line
        $verification = & npx convex env get JWT_PRIVATE_KEY | Select-Object -First 1
        Write-Host "Verification - First line: $verification"
    } else {
        Write-Host "ERROR: Failed to set JWT_PRIVATE_KEY. Exit code: $LASTEXITCODE"
    }
    
    # Clean up temp file
    Remove-Item $tempFile -Force -ErrorAction SilentlyContinue
}
catch {
    Write-Host "ERROR: Exception occurred: $($_.Exception.Message)"
}
