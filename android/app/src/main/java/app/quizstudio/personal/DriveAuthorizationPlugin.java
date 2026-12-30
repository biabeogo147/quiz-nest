package app.quizstudio.personal;

import android.accounts.Account;
import android.accounts.AccountManager;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.*;
import com.google.android.gms.common.api.Scope;
import java.util.Arrays;
import java.util.List;

@CapacitorPlugin(name = "DriveAuthorization")
public class DriveAuthorizationPlugin extends Plugin {
    private static final List<Scope> SCOPES = Arrays.asList(
        new Scope("https://www.googleapis.com/auth/drive.file"),
        new Scope("https://www.googleapis.com/auth/drive.appdata"));
    private AuthorizationClient client;
    private ActivityResultLauncher<Intent> picker;
    private ActivityResultLauncher<IntentSenderRequest> consent;
    private SharedPreferences profile;
    private PluginCall pending;
    private Account account;
    private String token;

    @Override public void load() {
        client = Identity.getAuthorizationClient(getActivity());
        profile = getActivity().getSharedPreferences("drive-profile", Activity.MODE_PRIVATE);
        picker = bridge.registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            if (pending == null) return;
            Intent data = result.getData();
            String name = data == null ? null : data.getStringExtra(AccountManager.KEY_ACCOUNT_NAME);
            if (result.getResultCode() != Activity.RESULT_OK || name == null) fail("cancelled");
            else request(name, true);
        });
        consent = bridge.registerForActivityResult(new ActivityResultContracts.StartIntentSenderForResult(), result -> {
            if (pending == null) return;
            if (result.getResultCode() != Activity.RESULT_OK) {
                fail("cancelled");
                return;
            }
            try {
                finishGrant(client.getAuthorizationResultFromIntent(result.getData()));
            } catch (Exception e) {
                fail("authorization");
            }
        });
    }

    private void fail(String code) {
        PluginCall call = pending;
        pending = null;
        if (call != null) call.reject("Google authorization unavailable", code);
    }

    @PluginMethod public void authorize(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (pending != null) {
                call.reject("Busy", "cancelled");
                return;
            }
            pending = call;
            if (!call.getBoolean("interactive", false)) {
                String name = profile.getString("name", null);
                if (name == null) fail("authorization");
                else request(name, false);
                return;
            }
            try {
                picker.launch(AccountManager.newChooseAccountIntent(null, null,
                    new String[]{"com.google"}, null, null, null, null));
            } catch (RuntimeException e) {
                fail("authorization");
            }
        });
    }

    private void request(String name, boolean interactive) {
        PluginCall call = pending;
        account = new Account(name, "com.google");
        try {
            AuthorizationRequest request = AuthorizationRequest.builder()
                .setAccount(account).setRequestedScopes(SCOPES).setOptOutIncludingGrantedScopes(true).build();
            client.authorize(request).addOnCompleteListener(task -> {
                if (pending != call) return;
                if (!task.isSuccessful()) {
                    fail("authorization");
                    return;
                }
                AuthorizationResult grant = task.getResult();
                if (!grant.hasResolution()) finishGrant(grant);
                else if (!interactive || grant.getPendingIntent() == null) fail("authorization");
                else {
                    try {
                        consent.launch(new IntentSenderRequest.Builder(grant.getPendingIntent()).build());
                    } catch (RuntimeException e) {
                        fail("authorization");
                    }
                }
            });
        } catch (RuntimeException e) {
            fail("authorization");
        }
    }

    private void finishGrant(AuthorizationResult grant) {
        if (grant.getAccessToken() == null || !grant.getGrantedScopes().containsAll(
                Arrays.asList(SCOPES.get(0).getScopeUri(), SCOPES.get(1).getScopeUri()))) {
            fail("forbidden");
            return;
        }
        token = grant.getAccessToken();
        JSObject reply = new JSObject();
        reply.put("accessToken", token);
        reply.put("scopes", new JSArray(grant.getGrantedScopes()));
        PluginCall call = pending;
        pending = null;
        call.resolve(reply);
    }

    // Remember only the account hint after Drive about.get verifies the profile.
    @PluginMethod public void remember(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (account != null) profile.edit().putString("name", account.name).apply();
            call.resolve();
        });
    }

    @PluginMethod public void disconnect(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            profile.edit().remove("name").apply();
            token = null;
            account = null;
            call.resolve();
        });
    }

    @PluginMethod public void invalidate(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            String previous = token;
            token = null;
            if (previous == null) call.resolve();
            else client.clearToken(ClearTokenRequest.builder().setToken(previous).build())
                .addOnCompleteListener(task -> call.resolve());
        });
    }

    @PluginMethod public void revoke(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (account == null || token == null) {
                call.reject("Reconnect first", "authorization");
                return;
            }
            client.revokeAccess(RevokeAccessRequest.builder().setAccount(account).setScopes(SCOPES).build())
                .addOnSuccessListener(unused -> disconnect(call))
                .addOnFailureListener(error -> call.reject("Revoke failed", "authorization"));
        });
    }
}
