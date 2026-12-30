package app.quizstudio.personal;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle state) {
        registerPlugin(DriveAuthorizationPlugin.class);
        super.onCreate(state);
    }
}
