# Dadı — yayına alma betiği
# Kullanım: BILGE klasöründe sağ tık > "PowerShell ile çalıştır", ya da terminalde:
#   powershell -NoProfile -ExecutionPolicy Bypass -File yayinla.ps1
#
# Sırayla: testler + derleme -> Vercel'e yayın -> GitHub'a gönderme.
# Bir adım başarısız olursa durur, nedenini yazar.

$ErrorActionPreference = "Stop"
$kok = Split-Path -Parent $MyInvocation.MyCommand.Path
$app = Join-Path $kok "app"

function Baslik($metin) {
    Write-Host ""
    Write-Host "=== $metin ===" -ForegroundColor Cyan
}

Set-Location $app

Baslik "1/4  Testler ve derleme"
npx vercel build --prod --yes
if ($LASTEXITCODE -ne 0) {
    Write-Host "Derleme başarısız. Yukarıdaki hatayı Claude'a gösterebilirsin; yayın yapılmadı." -ForegroundColor Red
    exit 1
}

Baslik "2/4  Vercel'e yayın"
# Vercel ara sıra "Not authorized" döndürüyor; ikinci deneme genelde geçiyor.
npx vercel deploy --prebuilt --prod --yes
if ($LASTEXITCODE -ne 0) {
    Write-Host "İlk deneme başarısız, bir kez daha deneniyor..." -ForegroundColor Yellow
    Start-Sleep -Seconds 3
    npx vercel deploy --prebuilt --prod --yes
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Yayın başarısız. İnternet ya da Vercel oturumu sorunlu olabilir." -ForegroundColor Red
        exit 1
    }
}

Baslik "3/4  Canlı sürüm kontrolü"
$yerel = (Select-String -Path (Join-Path $app "dist\index.html") -Pattern 'assets/index-[A-Za-z0-9_-]+\.js').Matches[0].Value
try {
    $canliSayfa = (Invoke-WebRequest -Uri "https://bilge-omega.vercel.app/" -UseBasicParsing).Content
    $canli = ([regex]'assets/index-[A-Za-z0-9_-]+\.js').Match($canliSayfa).Value
    if ($yerel -eq $canli) {
        Write-Host "Canlı sürüm güncel: $canli" -ForegroundColor Green
    } else {
        Write-Host "Canlıdaki sürüm farklı görünüyor (yerel: $yerel, canlı: $canli)." -ForegroundColor Yellow
        Write-Host "Vercel bazen birkaç saniye gecikir; bir dakika sonra siteyi yenileyip bak." -ForegroundColor Yellow
    }
} catch {
    Write-Host "Canlı sürüm kontrol edilemedi (internet?). Yayın komutu yine de başarılıydı." -ForegroundColor Yellow
}

Baslik "4/4  GitHub'a gönderme"
Set-Location $kok
git push
if ($LASTEXITCODE -ne 0) {
    Write-Host "Gönderme başarısız. GitHub girişi istenmiş olabilir; komutu kendin çalıştırıp pencereyi onayla:" -ForegroundColor Red
    Write-Host "  cd `"$kok`"" -ForegroundColor Red
    Write-Host "  git push" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Bitti. Telefonda uygulamayı kapatıp açınca yeni sürüm iner." -ForegroundColor Green
Write-Host "Ayarlar'ın en altındaki sürüm tarihi bugünü göstermeli." -ForegroundColor Green
