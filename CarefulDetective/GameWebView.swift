import SwiftUI
import WebKit
import AVFoundation
import UIKit

struct GameWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let userContent = WKUserContentController()
        let iosFlagScript = WKUserScript(
            source: "window.__CAREFUL_DETECTIVE_IOS__ = true;",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        )
        userContent.addUserScript(iosFlagScript)

        let coordinator = context.coordinator
        userContent.add(coordinator, name: "nativeTTS")
        userContent.add(coordinator, name: "nativeHaptic")
        config.userContentController = userContent

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = coordinator
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 1.0, green: 0.976, blue: 0.933, alpha: 1.0)
        webView.scrollView.backgroundColor = UIColor(red: 1.0, green: 0.976, blue: 0.933, alpha: 1.0)
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.showsVerticalScrollIndicator = false
        webView.scrollView.showsHorizontalScrollIndicator = false
        webView.allowsLinkPreview = false
        webView.allowsBackForwardNavigationGestures = false

        loadLocalGame(into: webView)
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {
        // State is managed interactively inside the bundled offline game.
    }

    static func dismantleUIView(_ uiView: WKWebView, coordinator: Coordinator) {
        uiView.configuration.userContentController.removeScriptMessageHandler(forName: "nativeTTS")
        uiView.configuration.userContentController.removeScriptMessageHandler(forName: "nativeHaptic")
        coordinator.stopSpeaking()
    }

    private func loadLocalGame(into webView: WKWebView) {
        if let indexURL = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Game") {
            let gameFolderURL = indexURL.deletingLastPathComponent()
            webView.loadFileURL(indexURL, allowingReadAccessTo: gameFolderURL)
            return
        }

        if let fallbackURL = Bundle.main.url(forResource: "index", withExtension: "html") {
            let folderURL = fallbackURL.deletingLastPathComponent()
            webView.loadFileURL(fallbackURL, allowingReadAccessTo: folderURL)
            return
        }

        let fallbackHTML = """
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
        <body style="font-family:-apple-system,sans-serif;background:#FFF9EE;color:#3E2C1E;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;padding:24px;text-align:center;">
          <div>
            <h2>资源未找到</h2>
            <p>未能定位 Game/index.html，请检查工程资源配置。</p>
          </div>
        </body>
        </html>
        """
        webView.loadHTMLString(fallbackHTML, baseURL: nil)
    }

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        private let synthesizer = AVSpeechSynthesizer()
        private let lightImpact = UIImpactFeedbackGenerator(style: .light)
        private let mediumImpact = UIImpactFeedbackGenerator(style: .medium)
        private let heavyImpact = UIImpactFeedbackGenerator(style: .heavy)
        private let notificationFeedback = UINotificationFeedbackGenerator()
        private let selectionFeedback = UISelectionFeedbackGenerator()

        override init() {
            super.init()
            lightImpact.prepare()
            mediumImpact.prepare()
            notificationFeedback.prepare()
        }

        func stopSpeaking() {
            if synthesizer.isSpeaking {
                synthesizer.stopSpeaking(at: .immediate)
            }
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            switch message.name {
            case "nativeTTS":
                handleTTS(body: message.body)
            case "nativeHaptic":
                handleHaptic(body: message.body)
            default:
                break
            }
        }

        private func handleTTS(body: Any) {
            guard let dict = body as? [String: Any] else { return }
            let action = dict["action"] as? String ?? "speak"
            if action == "stop" {
                stopSpeaking()
                return
            }

            guard let text = dict["text"] as? String, !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
                return
            }

            let lang = dict["lang"] as? String ?? "zh-CN"
            let rawRate = (dict["rate"] as? NSNumber)?.floatValue ?? 0.9

            do {
                let session = AVAudioSession.sharedInstance()
                try session.setCategory(.playback, mode: .spokenAudio, options: [.mixWithOthers])
                try session.setActive(true)
            } catch {
                // Keep speaking even if session re-activation fails.
            }

            if synthesizer.isSpeaking {
                synthesizer.stopSpeaking(at: .immediate)
            }

            let utterance = AVSpeechUtterance(string: text)
            utterance.voice = selectBestVoice(for: lang)
            let clamped: Float = max(0.5, min(1.3, rawRate))
            // Map JS rate (0.75 slow .. 1.0 normal) to natural iOS AVSpeechUtterance range (~0.38 .. 0.45)
            utterance.rate = 0.32 + (clamped - 0.5) * 0.25
            utterance.pitchMultiplier = 1.04
            utterance.volume = 1.0

            synthesizer.speak(utterance)
        }

        private func selectBestVoice(for language: String) -> AVSpeechSynthesisVoice? {
            let normalized = language.lowercased()
            let voices = AVSpeechSynthesisVoice.speechVoices().filter {
                $0.language.lowercased() == normalized ||
                $0.language.lowercased().hasPrefix(String(normalized.prefix(2)))
            }
            if let enhanced = voices.first(where: { $0.language.lowercased() == normalized && $0.quality == .enhanced }) {
                return enhanced
            }
            if let exact = AVSpeechSynthesisVoice(language: language) {
                return exact
            }
            return voices.first
        }

        private func handleHaptic(body: Any) {
            let style = (body as? String) ?? ((body as? [String: Any])?["style"] as? String) ?? "light"
            DispatchQueue.main.async { [weak self] in
                guard let self = self else { return }
                switch style {
                case "success":
                    self.notificationFeedback.notificationOccurred(.success)
                    self.notificationFeedback.prepare()
                case "warning":
                    self.notificationFeedback.notificationOccurred(.warning)
                    self.notificationFeedback.prepare()
                case "error":
                    self.notificationFeedback.notificationOccurred(.error)
                    self.notificationFeedback.prepare()
                case "medium":
                    self.mediumImpact.impactOccurred()
                    self.mediumImpact.prepare()
                case "heavy":
                    self.heavyImpact.impactOccurred()
                    self.heavyImpact.prepare()
                case "selection":
                    self.selectionFeedback.selectionChanged()
                    self.selectionFeedback.prepare()
                default:
                    self.lightImpact.impactOccurred()
                    self.lightImpact.prepare()
                }
            }
        }
    }
}
