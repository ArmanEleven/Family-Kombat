import fs from 'node:fs';
import path from 'node:path';

const javaRoot = path.resolve('android/app/src/main/java');

function findMainActivity(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findMainActivity(target);
      if (found) return found;
    } else if (entry.name === 'MainActivity.java') {
      return target;
    }
  }
  return null;
}

if (!fs.existsSync(javaRoot)) {
  throw new Error(`Android Java source directory not found: ${javaRoot}`);
}

const activityFile = findMainActivity(javaRoot);
if (!activityFile) throw new Error('MainActivity.java not found after Capacitor sync');

const original = fs.readFileSync(activityFile, 'utf8');
const packageName = original.match(/^package\s+([\w.]+);/m)?.[1];
if (!packageName) {
  throw new Error('Cannot determine Java package from MainActivity.java');
}

const javaSource = `package ${packageName};

import android.content.pm.ActivityInfo;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    hideSystemUi();
  }

  @Override public void onWindowFocusChanged(boolean hasFocus) {
    super.onWindowFocusChanged(hasFocus);
    if (hasFocus) hideSystemUi();
  }

  private void hideSystemUi() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      getWindow().setDecorFitsSystemWindows(false);
      WindowInsetsController controller = getWindow().getInsetsController();
      if (controller != null) {
        controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
        controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      }
    } else {
      getWindow().getDecorView().setSystemUiVisibility(5894 | 1024 | 512 | 4096);
    }
  }
}
`;

fs.writeFileSync(activityFile, javaSource);

const manifestFile = 'android/app/src/main/AndroidManifest.xml';
let manifest = fs.readFileSync(manifestFile, 'utf8');
if (/android:screenOrientation="[^"]+"/.test(manifest)) {
  manifest = manifest.replace(/android:screenOrientation="[^"]+"/, 'android:screenOrientation="landscape"');
} else if (/<activity\b/.test(manifest)) {
  manifest = manifest.replace(/<activity\b/, '<activity android:screenOrientation="landscape"');
} else {
  throw new Error('No activity element found in AndroidManifest.xml');
}

if (/android:icon="[^"]+"/.test(manifest)) {
  manifest = manifest.replace(/android:icon="[^"]+"/, 'android:icon="@drawable/ic_family_kombat"');
} else if (/<application\b/.test(manifest)) {
  manifest = manifest.replace(/<application\b/, '<application android:icon="@drawable/ic_family_kombat"');
} else {
  throw new Error('No application element found in AndroidManifest.xml');
}

if (/android:roundIcon="[^"]+"/.test(manifest)) {
  manifest = manifest.replace(/android:roundIcon="[^"]+"/, 'android:roundIcon="@drawable/ic_family_kombat"');
}
fs.writeFileSync(manifestFile, manifest);

const iconDirectory = 'android/app/src/main/res/drawable';
fs.mkdirSync(iconDirectory, { recursive: true });
fs.writeFileSync(path.join(iconDirectory, 'ic_family_kombat.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#080b10" android:pathData="M0,0h108v108h-108z"/><path android:fillColor="#f2a93b" android:pathData="M18,18h72v14h-58v16h46v14h-46v28h-14z"/><path android:fillColor="#f3ead6" android:pathData="M49,18h12v72h-12z"/><path android:fillColor="#d23a2e" android:pathData="M70,18h20v14h-7v58h-13z"/></vector>`);

console.log('Android configured: landscape, immersive fullscreen, keep-screen-on, Family Kombat icon.');
