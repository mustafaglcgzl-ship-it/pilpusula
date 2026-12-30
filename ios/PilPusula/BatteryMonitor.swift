import SwiftUI
import UIKit

@MainActor
final class BatteryMonitor: ObservableObject {
    @Published private(set) var level: Int?
    @Published private(set) var state: UIDevice.BatteryState = .unknown

    init() {
        UIDevice.current.isBatteryMonitoringEnabled = true
        refresh()
    }

    func refresh() {
        let battery = UIDevice.current
        let rawLevel = battery.batteryLevel
        level = rawLevel >= 0 ? Int((rawLevel * 100).rounded()) : nil
        state = battery.batteryState
    }

    var stateDescription: String {
        switch state {
        case .charging:
            return "Şarj oluyor"
        case .full:
            return "Şarj dolu"
        case .unplugged:
            return "Şarjda değil"
        case .unknown:
            return "Durum alınamıyor"
        @unknown default:
            return "Durum alınamıyor"
        }
    }
}
