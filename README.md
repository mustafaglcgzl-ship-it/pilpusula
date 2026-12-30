# PilPusula

PilPusula, masaüstü ve iPhone'da kurulabilen, çevrimdışı açılabilen bir web uygulamasıdır. Derleme veya Xcode gerekmez.

## iPhone'a ekleme

1. Uygulama dosyalarını HTTPS destekleyen bir statik web barındırma hizmetine yükleyin.
2. iPhone'da yayınlanan HTTPS adresini **Safari** ile açın.
3. **Paylaş** düğmesine, ardından **Ana Ekrana Ekle** seçeneğine dokunun.

## Windows masaüstüne ekleme

Uygulamayı HTTPS adresinde Chrome veya Edge ile açın ve adres çubuğundaki yükleme simgesini ya da sayfadaki **Uygulamayı yükle** düğmesini kullanın.

## iPhone'da gerçek pil yüzdesi

Web/PWA sürümü iOS Safari'den gerçek pil yüzdesi alamaz; bu nedenle iPhone'da elle girilen değer gösterilebilir. Yerel iOS sürümü `ios/PilPusula.xcodeproj` içindedir ve iOS'un sağladığı gerçek pil yüzdesi ile şarj durumunu gösterir.

Derlemek ve iPhone'a yüklemek için Mac'te Xcode gerekir:

1. Depoyu Mac'e indirin ve `ios/PilPusula.xcodeproj` dosyasını Xcode'da açın.
2. iPhone'u Mac'e bağlayıp Xcode'daki hedef cihaz olarak seçin.
3. Signing bölümünde kendi Apple hesabınızı seçin, sonra **Run** düğmesine basın.

Yerel uygulama da iOS'un paylaşmadığı pil sıcaklığını veya uygulama bazlı tüketimi okuyamaz; şarjı otomatik olarak durduramaz.

## Mac olmadan iPhone'da pil yüzdesi

iOS Safari canlı pil API'sini sunmaz. Tek seferlik gerçek pil yüzdesini sayfada göstermek için iPhone'daki **Kestirmeler** uygulamasında bir kestirme oluşturun:

1. **Pil Düzeyini Al** eylemini ekleyin.
2. Bir **URL** eylemi ekleyip `https://raw.githack.com/mustafaglcgzl-ship-it/pilpusula/main/index.html?battery=` adresinin sonuna **Pil Düzeyi** değişkenini ekleyin.
3. Sonuna **URL'leri Aç** eylemini ekleyin ve kestirmeyi çalıştırın.

Her çalıştırma, pil yüzdesini o an için sayfaya aktarır; arka planda veya sürekli ölçüm yapmaz. Şarj durumu, pil sıcaklığı ve uygulama bazlı tüketim bu yolla da alınamaz.

## GitHub Pages ile herkese açık yayınlama

1. GitHub'da **public** bir depo oluşturun. Depo adı `pilpusula` olursa adres `https://KULLANICI.github.io/pilpusula/` olur.
2. Bu projedeki `index.html`, `style.css`, `app.js`, `manifest.json`, `service-worker.js`, `icon.svg`, `icon-192.png`, `icon-512.png` ve `.github/workflows/pages.yml` dosyalarını depoya yükleyin. Başka kişisel dosyaları eklemeyin.
3. Depoda **Settings → Pages → Build and deployment → Source → GitHub Actions** seçin.
4. `main` veya `master` dalına yükleme yapınca Actions yayını başlatır. Tamamlanınca adres **Settings → Pages** bölümünde görünür.

## Yerel önizleme

Bilgisayarda Python kuruluysa proje klasöründe `python -m http.server 8000` komutunu çalıştırıp `http://localhost:8000` adresini açın. Bu adres yalnızca aynı bilgisayardaki önizleme içindir; iPhone'a yüklemek için HTTPS üzerinde yayın gerekir.

## Cihaz erişimi ve tahminler

- Tarayıcı canlı pil yüzdesi ve şarj bilgisini destekliyorsa gösterilir; desteklemiyorsa yüzde elle girilebilir.
- iOS/web uygulamaları arka plan uygulamalarını kapatamaz, sıcaklığı okuyamaz veya şarjı %80'de kesip daha sonra başlatamaz.
- Kalan süre, yeterli gerçek ölçüm yoksa saatte yaklaşık %12 tüketim varsayımıyla hesaplanır; canlı pil verisi destekleniyorsa uygulama açıkken alınan son ölçümlerden hız tahmini yapılır.
- Pil trendi yalnızca uygulama açıkken ve canlı pil verisi desteklenince kaydedilir. Ölçüm geçmişi ve elle girilen pil yüzdesi bu tarayıcıda saklanır; uygulama kapalıyken veya iOS'un pil verisi sunmadığı yerde trend ölçülmez.
- İki yıllık görünüm, şu anki şarjın gün içinde tüketilen miktarı temsil ettiğini varsayan kaba bir senaryodur; 500 tam döngüde %20 kapasite kaybı kabul eder. Pil yüzdesi tek başına gerçek pil sağlığını veya kullanım alışkanlığını göstermez; bu değerler kesin ölçüm değildir.
- Hesap veya uzaktaki bir sunucuya veri gönderimi yoktur.
