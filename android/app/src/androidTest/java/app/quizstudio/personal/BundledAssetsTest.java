package app.quizstudio.personal;

import static org.junit.Assert.*;
import android.content.Context;
import android.content.res.AssetManager;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.InputStream;
import java.util.Arrays;
import java.util.Scanner;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class BundledAssetsTest {
    @Test
    public void usesBundledAssetsWithoutServerOrWorker() throws Exception {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        AssetManager files = context.getAssets();
        try (InputStream input = files.open("capacitor.config.json");
             Scanner scanner = new Scanner(input, "UTF-8").useDelimiter("\\A")) {
            JSONObject config = new JSONObject(scanner.next());
            assertEquals(context.getPackageName(), config.getString("appId"));
            assertFalse(config.getJSONObject("server").has("url"));
        }
        assertFalse(Arrays.asList(files.list("public")).contains("sw.js"));
        try (InputStream html = files.open("public/index.html")) {
            assertTrue(html.read() >= 0);
        }
    }
}
