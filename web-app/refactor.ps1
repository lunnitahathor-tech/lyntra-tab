$srcDir = "C:\Users\eliza\OneDrive\Escritorio\treasury-os\web-app\src"
$count = 0

Get-ChildItem -Path $srcDir -Recurse -Filter "*.tsx" | ForEach-Object {
    $file = $_.FullName
    $content = [System.IO.File]::ReadAllText($file)
    $original = $content

    # 1. Replace font-black with font-semibold (except in ui/ folder)
    if ($file -notmatch "\\ui\\") {
        $content = $content -replace 'font-black', 'font-semibold'
    }

    # 2. Remove standalone italic class (not in import statements or variable names)
    # Match " italic" as a class but not words like "italic" in strings
    $content = $content -replace '(?<=className="[^"]*)\s+italic(?=")', ''
    $content = $content -replace '(?<=className="[^"]*)italic\s+', ''
    $content = $content -replace '(?<=className=")italic\s+', ''

    # 3. Replace tracking-widest with tracking-wide
    $content = $content -replace 'tracking-widest', 'tracking-wide'

    # 4. Replace tracking-[0.2em] and similar with tracking-wide
    $content = $content -replace 'tracking-\[0\.2em\]', 'tracking-wide'
    $content = $content -replace 'tracking-\[0\.3em\]', 'tracking-wider'
    $content = $content -replace 'tracking-\[0\.4em\]', 'tracking-wider'
    $content = $content -replace 'tracking-\[0\.1em\]', 'tracking-wide'

    # 5. Replace text-[10px] with text-xs
    $content = $content -replace 'text-\[10px\]', 'text-xs'

    # 6. Replace text-[9px] with text-xs
    $content = $content -replace 'text-\[9px\]', 'text-xs'

    # 7. Replace text-[8px] with text-[10px]
    $content = $content -replace 'text-\[8px\]', 'text-[10px]'

    # 8. Replace text-[11px] with text-sm
    $content = $content -replace 'text-\[11px\]', 'text-sm'

    # 9. Replace rounded-[3rem] with rounded-2xl
    $content = $content -replace 'rounded-\[3rem\]', 'rounded-2xl'

    # 10. Replace rounded-[2.5rem] with rounded-xl
    $content = $content -replace 'rounded-\[2\.5rem\]', 'rounded-xl'

    # 11. Replace rounded-[2rem] with rounded-xl
    $content = $content -replace 'rounded-\[2rem\]', 'rounded-xl'

    # 12. Replace tracking-tighter with tracking-tight
    $content = $content -replace 'tracking-tighter', 'tracking-tight'

    if ($content -ne $original) {
        [System.IO.File]::WriteAllText($file, $content)
        $count++
        Write-Output "Updated: $file"
    }
}

Write-Output "`nTotal files updated: $count"
