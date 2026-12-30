const range = document.querySelector("#battery-range");
const checks = [...document.querySelectorAll(".tip-check")];
const preferenceKey = "pilpusula-preferences";
const historyKey = "pilpusula-history";
let manualLevel = 72;
let batteryIsCharging = false;
let liveBatteryAvailable = false;
let shortcutBatteryLevel = null;
let history = [];
let sessionSamples = [];

try {
  const savedLevel = Number(localStorage.getItem(preferenceKey));
  if (Number.isFinite(savedLevel) && savedLevel >= 0 && savedLevel <= 100) manualLevel = savedLevel;
} catch (error) {
  console.error("Kaydedilmiş pil yüzdesi okunamadı:", error);
}
const shortcutLevel = new URLSearchParams(location.search).get("battery");
if (shortcutLevel !== null) {
  const parsedLevel = Number(shortcutLevel.trim().replace(/%$/, ""));
  if (Number.isFinite(parsedLevel) && parsedLevel >= 0 && parsedLevel <= 100) {
    shortcutBatteryLevel = Math.round(parsedLevel);
    manualLevel = shortcutBatteryLevel;
  }
}
range.value = String(manualLevel);

try {
  const savedHistory = JSON.parse(localStorage.getItem(historyKey) || "[]");
  if (Array.isArray(savedHistory)) {
    history = savedHistory.filter((item) =>
      Number.isFinite(item.level) && item.level >= 0 && item.level <= 100 &&
      Number.isFinite(item.timestamp) && item.timestamp <= Date.now()
    ).sort((first, second) => first.timestamp - second.timestamp).slice(-48);
  }
} catch (error) {
  console.error("Pil geçmişi okunamadı:", error);
}

function formatDuration(hours) {
  if (!Number.isFinite(hours) || hours <= 0) return "—";
  const totalMinutes = Math.round(hours * 60);
  const wholeHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (wholeHours === 0) return `${minutes} dk`;
  return minutes ? `${wholeHours} sa ${minutes} dk` : `${wholeHours} sa`;
}

function getObservedRate() {
  const phaseSamples = sessionSamples.filter((item) => item.charging === batteryIsCharging).slice(-6);
  if (phaseSamples.length < 2) return null;
  const first = phaseSamples[0];
  const last = phaseSamples[phaseSamples.length - 1];
  const elapsedHours = (last.timestamp - first.timestamp) / 3600000;
  if (elapsedHours < (2 / 60)) return null;
  const changePerHour = (last.level - first.level) / elapsedHours;
  if (batteryIsCharging ? changePerHour <= 0.2 : changePerHour >= -0.2) return null;
  return Math.abs(changePerHour);
}

function renderHistory() {
  const line = document.querySelector("#history-line");
  const dot = document.querySelector("#history-dot");
  const samples = history.slice(-24);
  const points = samples.map((item, index) => {
    const x = samples.length === 1 ? 30 : 30 + index * (555 / (samples.length - 1));
    const y = 125 - item.level * 1.05;
    return [x, y];
  });
  line.setAttribute("points", points.map((point) => point.join(",")).join(" "));
  if (points.length) {
    const last = points[points.length - 1];
    dot.setAttribute("cx", String(last[0]));
    dot.setAttribute("cy", String(last[1]));
    dot.hidden = false;
  } else {
    dot.hidden = true;
  }

  document.querySelector("#history-count").textContent = `${history.length} ölçüm`;
  const rate = getObservedRate();
  document.querySelector("#trend-rate").textContent = rate
    ? `${rate.toFixed(1)}% / saat`
    : "Yeterli ölçüm bekleniyor";
  document.querySelector("#history-caption").textContent = history.length < 2
    ? "Pil seviyesi değiştikçe ölçüm eklenir. Uygulama kapalıyken ölçüm yapmaz."
    : "Grafik bu cihazda alınan son pil ölçümlerini gösterir; uygulama kapalıyken kayıt alınmaz.";
}

function recordObservation(level, force = false) {
  const timestamp = Date.now();
  const lastSessionSample = sessionSamples[sessionSamples.length - 1];
  if (lastSessionSample && timestamp - lastSessionSample.timestamp < 60000) return;
  if (!force && lastSessionSample && lastSessionSample.level === level) return;
  const sample = { level, timestamp, charging: batteryIsCharging };
  sessionSamples.push(sample);
  sessionSamples = sessionSamples.slice(-24);
  history.push(sample);
  history = history.slice(-48);
  try {
    localStorage.setItem(historyKey, JSON.stringify(history));
  } catch (error) {
    console.error("Pil ölçümü kaydedilemedi:", error);
  }
  renderHistory();
}

function render() {
  const level = Math.max(0, Math.min(100, manualLevel));
  const observedRate = getObservedRate();
  const estimatedRate = observedRate || 12;
  const remaining = level / estimatedRate;
  const estimatedDailyCycles = Math.max(0.2, (100 - level) / 100);
  const forecast = Math.max(60, Math.round(100 - (730 * estimatedDailyCycles / 500) * 20));

  document.querySelector("#battery-percent").textContent = String(level);
  document.querySelector("#range-value").textContent = `${level}%`;
  document.querySelector("#battery-fill").style.width = `${level}%`;
  document.querySelector("#battery-fill").style.background = level < 20 ? "#f5d6b2" : "#cdebd8";
  document.querySelector("#remaining-label").textContent = batteryIsCharging ? "Tahmini 80% şarj süresi" : "Tahmini kalan süre";
  document.querySelector("#remaining-time").textContent = batteryIsCharging && level >= 80
    ? "80% sınırında"
    : formatDuration(batteryIsCharging ? (80 - level) / estimatedRate : remaining);
  document.querySelector("#remaining-source").textContent = observedRate
    ? `Son ${batteryIsCharging ? "şarj" : "deşarj"} ölçümlerinden yaklaşık %${observedRate.toFixed(1)}/saat hesaplandı.`
    : "Yeterli ölçüm oluşana kadar yaklaşık %12/saat varsayılır.";
  document.querySelector("#forecast-value").textContent = `~${forecast}%`;
  document.querySelector("#forecast-bar").style.width = `${forecast}%`;
  document.querySelector("#forecast-note").textContent =
    `Şu an %${level} şarj var. Kalanı gün içinde tüketilmiş saydım; günde en az 0,2 tam döngü ve her 500 döngüde %20 kapasite kaybı varsaydım. Gerçek pil sağlığı bu veriden ölçülemez.`;
  const tipTitle = document.querySelector("#instant-tip-title");
  const tipCopy = document.querySelector("#instant-tip-copy");
  if (!liveBatteryAvailable) {
    tipTitle.textContent = "Anlık öneri";
    tipCopy.textContent = `Pil seviyesi %${level}. Canlı şarj bilgisi yok; düşük pilde parlaklığı azaltıp güç tasarrufunu aç.`;
  } else if (level <= 20) {
    tipTitle.textContent = "Pil düşük";
    tipCopy.textContent = "Güç tasarrufunu aç, ekran parlaklığını azalt ve yakınında şarj imkânı bulundur.";
  } else if (batteryIsCharging && level >= 80) {
    tipTitle.textContent = "Şarj %80'i geçti";
    tipCopy.textContent = "Bu uygulama şarjı durduramaz. Cihazında şarj sınırı varsa pil ayarlarından etkinleştir.";
  } else if (batteryIsCharging) {
    tipTitle.textContent = "Şarj oluyor";
    tipCopy.textContent = `Şarj %${level}. Sıcak ortamda şarj etmekten kaçın; %80 sınırını cihaz ayarlarından kontrol et.`;
  } else if (level <= 40) {
    tipTitle.textContent = "Tasarruf zamanı";
    tipCopy.textContent = "Pil %40'ın altında. Kullanmadığın konum ve arka plan yenileme izinlerini gözden geçir.";
  } else {
    tipTitle.textContent = "Pil durumu iyi";
    tipCopy.textContent = "Kullanmadığın uygulamaların arka plan yenilemesini kapatmak tüketimi azaltmaya yardımcı olabilir.";
  }
  const percent = level;
  range.style.background = `linear-gradient(to right, #55aa7b 0%, #55aa7b ${percent}%, #e8efea ${percent}%, #e8efea 100%)`;
  try {
    if (shortcutBatteryLevel === null) {
      localStorage.setItem(preferenceKey, String(manualLevel));
    }
  } catch (error) {
    console.error("Pil yüzdesi kaydedilemedi:", error);
  }
}

range.addEventListener("input", () => {
  manualLevel = Number(range.value);
  if (shortcutBatteryLevel !== null) {
    shortcutBatteryLevel = null;
    document.querySelector("#battery-caption").textContent = "Elle girilen pil seviyesi";
    document.querySelector("#battery-source").textContent =
      "Bu tarayıcı canlı pil verisini paylaşmıyor. iPhone'da Kestirmeler ile gerçek yüzdeyi aktarabilir veya elle girebilirsin.";
    document.querySelector("#connection-label").textContent = "Elle girilen değer";
  }
  render();
});

checks.forEach((checkbox) => checkbox.addEventListener("change", () => {
  const done = checks.filter((item) => item.checked).length;
  document.querySelector("#tip-count").textContent = `${done} / ${checks.length}`;
}));

async function connectBattery() {
  if (!("getBattery" in navigator)) {
    if (shortcutBatteryLevel !== null) {
      document.querySelector("#battery-source").textContent =
        "iPhone Kestirmeler'den alınan gerçek pil yüzdesi. Bu, Kestirme çalıştırıldığı andaki tek seferlik ölçümdür; canlı güncellenmez.";
      document.querySelector("#battery-caption").textContent = "Kestirmeler'den alınan pil yüzdesi";
      document.querySelector("#charging-status").textContent = "Şarj durumu alınamıyor";
      document.querySelector("#connection-label").textContent = "Kestirme pil ölçümü";
    } else {
      document.querySelector("#battery-source").textContent =
        "Bu tarayıcı canlı pil verisini paylaşmıyor. iPhone'da Kestirmeler ile gerçek yüzdeyi aktarabilir veya elle girebilirsin.";
      document.querySelector("#battery-caption").textContent = "Elle girilen pil seviyesi";
    }
    return;
  }

  try {
    const battery = await navigator.getBattery();
    const update = () => {
      manualLevel = Math.round(battery.level * 100);
      batteryIsCharging = battery.charging;
      liveBatteryAvailable = true;
      range.value = String(manualLevel);
      document.querySelector("#charging-status").textContent = battery.charging ? "Şarj oluyor" : "Şarjda değil";
      document.querySelector("#battery-caption").textContent = "Tarayıcıdan alınan pil seviyesi";
      document.querySelector("#battery-source").textContent =
        "Pil yüzdesi tarayıcının sağladığı değerdir. Sıcaklık ve uygulama bazında tüketim verisi sunulmaz.";
      document.querySelector("#connection-label").textContent = "Canlı pil yüzdesi";
      document.querySelector(".live-state").classList.add("live");
      range.disabled = true;
      recordObservation(manualLevel, sessionSamples.length === 0);
      render();
    };
    update();
    battery.addEventListener("levelchange", update);
    battery.addEventListener("chargingchange", update);
  } catch (error) {
    document.querySelector("#battery-source").textContent =
      "Tarayıcı pil verisine erişemedi. Yüzdeyi kaydırıcıdan girebilirsin.";
    document.querySelector("#charging-status").textContent = "Elle güncelle";
  }
}

document.querySelector("#clear-history").addEventListener("click", () => {
  history = [];
  sessionSamples = [];
  try {
    localStorage.removeItem(historyKey);
  } catch (error) {
    console.error("Pil geçmişi temizlenemedi:", error);
  }
  renderHistory();
});

const installButton = document.querySelector("#install-button");
let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) return;
  await installPrompt.prompt();
  installPrompt = null;
  installButton.hidden = true;
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("PWA çevrimdışı desteği etkinleştirilemedi:", error);
    });
  });
}

render();
renderHistory();
connectBattery();
