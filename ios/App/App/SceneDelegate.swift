import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = QuizBridgeViewController()
        window?.makeKeyAndVisible()

        // Never forward OAuth callback parameters to WebView listeners.
        if connectionOptions.urlContexts.contains(where: { DriveAuthorization.consume($0.url) }) {
            return
        }
        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        let remaining = URLContexts.filter { !DriveAuthorization.consume($0.url) }
        if !remaining.isEmpty {
            SceneDelegateProxy.shared.scene(scene, openURLContexts: Set(remaining))
        }
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
