
param(

    [Parameter(Mandatory = $true)]
    [long]$UserId,

    [Parameter(Mandatory = $true)]
    [ValidateSet(
        "PATIENT",
        "DOCTOR",
        "LABORATORY",
        "GUARDIAN",
        "ADMIN"
    )]
    [string]$Role,

    [ValidateRange(1, 15)]
    [int]$ExpiryMinutes = 15
)

$ErrorActionPreference = "Stop"


# ==========================================
# 1. VALIDATE USER ID
# ==========================================

if ($UserId -le 0) {

    throw "User ID must be positive."
}


# ==========================================
# 2. READ JWT SECRET
# ==========================================

$Secret = $env:MEMBER2_JWT_SECRET

if ([string]::IsNullOrWhiteSpace($Secret)) {

    throw "MEMBER2_JWT_SECRET is not configured."
}

try {

    $SecretBytes = [Convert]::FromBase64String(
        $Secret
    )

} catch {

    throw "JWT secret must be valid Base64."
}

if ($SecretBytes.Length -lt 32) {

    throw "JWT secret must contain at least 32 bytes."
}


# ==========================================
# 3. CONFIGURE ISSUER AND AUDIENCE
# ==========================================

$Issuer = $env:MEMBER2_JWT_ISSUER

if ([string]::IsNullOrWhiteSpace($Issuer)) {

    $Issuer = "aarovya-member2-dev"
}

$Audience = $env:MEMBER2_JWT_AUDIENCE

if ([string]::IsNullOrWhiteSpace($Audience)) {

    $Audience = "aarovya-member2"
}


# ==========================================
# 4. BASE64 URL ENCODING
# ==========================================

function ConvertTo-Base64Url {

    param(
        [byte[]]$Bytes
    )

    return [Convert]::ToBase64String($Bytes).
        TrimEnd('=').
        Replace('+', '-').
        Replace('/', '_')
}


# ==========================================
# 5. TOKEN TIMESTAMPS
# ==========================================

$IssuedAt = [DateTimeOffset]::UtcNow.
    ToUnixTimeSeconds()

$ExpiresAt = $IssuedAt + ($ExpiryMinutes * 60)


# ==========================================
# 6. JWT HEADER
# ==========================================

$Header = [ordered]@{

    alg = "HS256"

    typ = "JWT"
}


# ==========================================
# 7. JWT PAYLOAD
# ==========================================

$Payload = [ordered]@{

    sub = $UserId.ToString()

    userId = $UserId

    roles = @($Role)

    iss = $Issuer

    aud = @($Audience)

    tokenType = "access"

    iat = $IssuedAt

    nbf = $IssuedAt

    exp = $ExpiresAt

    jti = [Guid]::NewGuid().ToString()
}


# ==========================================
# 8. CONVERT HEADER AND PAYLOAD
# ==========================================

$HeaderJson = $Header |
    ConvertTo-Json -Compress

$PayloadJson = $Payload |
    ConvertTo-Json -Compress

$HeaderEncoded = ConvertTo-Base64Url `
    -Bytes ([Text.Encoding]::UTF8.GetBytes(
        $HeaderJson
    ))

$PayloadEncoded = ConvertTo-Base64Url `
    -Bytes ([Text.Encoding]::UTF8.GetBytes(
        $PayloadJson
    ))

$SigningInput = "$HeaderEncoded.$PayloadEncoded"


# ==========================================
# 9. GENERATE HS256 SIGNATURE
# ==========================================

$Hmac = New-Object `
    System.Security.Cryptography.HMACSHA256

try {

    $Hmac.Key = $SecretBytes

    $SignatureBytes = $Hmac.ComputeHash(
        [Text.Encoding]::UTF8.GetBytes(
            $SigningInput
        )
    )

    $SignatureEncoded = ConvertTo-Base64Url `
        -Bytes $SignatureBytes

} finally {

    $Hmac.Dispose()

    [Array]::Clear(
        $SecretBytes,
        0,
        $SecretBytes.Length
    )
}


# ==========================================
# 10. GENERATE FINAL JWT
# ==========================================

$Token = "$SigningInput.$SignatureEncoded"

Write-Output $Token
