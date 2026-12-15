import SwiftUI
import AVFoundation

@main
struct CarefulDetectiveApp: App {
    init() {
        configureAudioSession()
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
                .preferredColorScheme(.light)
        }
    }

    private func configureAudioSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .spokenAudio, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            print("[CarefulDetective] Audio session configuration failed: \(error.localizedDescription)")
        }
    }
}
