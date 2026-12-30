import UIKit
import Capacitor
import GoogleSignIn

final class QuizBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(DriveAuthorization())
    }
}

@objc(DriveAuthorization)
final class DriveAuthorization: CAPPlugin, CAPBridgedPlugin {
    let identifier = "DriveAuthorization"
    let jsName = "DriveAuthorization"
    let pluginMethods: [CAPPluginMethod] = ["authorize", "remember", "invalidate", "disconnect", "revoke"].map {
        CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise)
    }

    private let scopes = [
        "https://www.googleapis.com/auth/drive.file",
        "https://www.googleapis.com/auth/drive.appdata"
    ]
    private var generation = 0
    private var busy = false

    private static var clientID: String? {
        guard let id = Bundle.main.object(forInfoDictionaryKey: "GIDClientID") as? String,
              id.range(of: #"^[0-9]+-[a-zA-Z0-9-]+\.apps\.googleusercontent\.com$"#,
                       options: .regularExpression) != nil else { return nil }
        return id
    }

    static func consume(_ url: URL) -> Bool {
        guard let id = clientID,
              url.scheme?.lowercased() == id.components(separatedBy: ".").reversed().joined(separator: ".").lowercased()
        else { return false }
        _ = GIDSignIn.sharedInstance.handle(url)
        return true
    }

    @objc func authorize(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard Self.clientID != nil else {
                call.reject("Missing iOS OAuth client", "configuration")
                return
            }
            guard !busy, let presenter = bridge?.viewController else {
                call.reject("Unavailable", "cancelled")
                return
            }
            busy = true
            defer { busy = false }
            let request = generation
            let sdk = GIDSignIn.sharedInstance
            do {
                let user: GIDGoogleUser
                if call.getBool("interactive") == true {
                    if call.getBool("switchAccount") == true { sdk.signOut() }
                    let result = try await sdk.signIn(withPresenting: presenter, hint: nil, additionalScopes: scopes)
                    user = result.user
                } else {
                    user = try await sdk.restorePreviousSignIn()
                }
                let fresh = try await user.refreshTokensIfNeeded()
                guard request == generation else {
                    sdk.signOut()
                    call.reject("Cancelled", "cancelled")
                    return
                }
                guard let granted = fresh.grantedScopes, Set(scopes).isSubset(of: Set(granted)) else {
                    call.reject("Missing Drive permissions", "forbidden")
                    return
                }
                guard let lifetime = fresh.accessToken.expirationDate?.timeIntervalSinceNow, lifetime > 15 else {
                    call.reject("Expired", "authorization")
                    return
                }
                // Refresh credentials stay in SDK-managed Keychain storage.
                call.resolve(["accessToken": fresh.accessToken.tokenString, "scopes": scopes,
                              "expiresIn": Int(lifetime)])
            } catch {
                let cancelled = (error as NSError).code == -5 // kGIDSignInErrorCodeCanceled
                call.reject("Google authorization unavailable", cancelled ? "cancelled" : "authorization")
            }
        }
    }

    // The SDK stores the session itself. JS remembers only the verified Drive permissionId.
    @objc func remember(_ call: CAPPluginCall) { call.resolve() }

    @objc func invalidate(_ call: CAPPluginCall) { disconnect(call) }

    @objc func disconnect(_ call: CAPPluginCall) {
        Task { @MainActor in
            generation += 1
            if Self.clientID != nil { GIDSignIn.sharedInstance.signOut() }
            call.resolve()
        }
    }

    @objc func revoke(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard !busy, Self.clientID != nil, GIDSignIn.sharedInstance.currentUser != nil else {
                call.reject("Reconnect first", "authorization")
                return
            }
            busy = true
            defer { busy = false }
            do {
                try await GIDSignIn.sharedInstance.disconnect()
                call.resolve()
            } catch {
                call.reject("Revoke failed", "authorization")
            }
        }
    }
}
