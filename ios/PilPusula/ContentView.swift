import SwiftUI
import UIKit

struct ContentView: View {
    @StateObject private var battery = BatteryMonitor()

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    VStack(spacing: 12) {
                        Image(systemName: "battery.100percent")
                            .font(.system(size: 42, weight: .medium))
                            .foregroundStyle(.green)
                            .accessibilityHidden(true)

                        Text(battery.level.map { "\($0)%" } ?? "Veri alınamıyor")
                            .font(.system(size: 48, weight: .bold, design: .rounded))
                            .contentTransition(.numericText())
                            .accessibilityLabel(battery.level.map { "Pil yüzde \($0)" } ?? "Pil yüzdesi alınamıyor")

                        Text(battery.stateDescription)
                            .font(.headline)
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 30)
                    .background(.background, in: RoundedRectangle(cornerRadius: 24))

                    if let level = battery.level {
                        ProgressView(value: Double(level), total: 100)
                            .tint(.green)
                            .padding(.horizontal, 4)
                    }

                    VStack(alignment: .leading, spacing: 12) {
                        Label("Gerçek cihaz ölçümü", systemImage: "checkmark.seal.fill")
                            .font(.headline)
                            .foregroundStyle(.green)

                        Text("Yüzde ve şarj durumu iOS tarafından okunur; elle girilmez ve tahmin edilmez.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(18)
                    .background(.background, in: RoundedRectangle(cornerRadius: 20))

                    VStack(alignment: .leading, spacing: 10) {
                        Text("iOS'un paylaşmadığı bilgiler")
                            .font(.headline)
                        Text("Pil sıcaklığı, diğer uygulamaların pil tüketimi ve şarjı otomatik olarak %80'de durdurma bu uygulama tarafından alınamaz veya kontrol edilemez. Pil sağlığı ve uygulama bazlı tüketim için iPhone Ayarlar > Pil bölümünü kullan.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(18)
                    .background(.background, in: RoundedRectangle(cornerRadius: 20))
                }
                .padding()
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("PilPusula")
            .onReceive(NotificationCenter.default.publisher(for: UIDevice.batteryLevelDidChangeNotification)) { _ in
                battery.refresh()
            }
            .onReceive(NotificationCenter.default.publisher(for: UIDevice.batteryStateDidChangeNotification)) { _ in
                battery.refresh()
            }
            .onReceive(NotificationCenter.default.publisher(for: UIApplication.didBecomeActiveNotification)) { _ in
                battery.refresh()
            }
        }
    }
}
