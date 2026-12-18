import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('android/app/src/main/java');
function find(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){const r=find(p);if(r)return r}else if(e.name==='MainActivity.java')return p}return null}
const file=find(root);if(!file)throw new Error('MainActivity.java not found after Capacitor sync');
const source=fs.readFileSync(file,'utf8');
const pkg=source.match(/^package\s+([\w.]+);/m)?.[1];if(!pkg)throw new Error('Cannot determine Android package name');
const java=`package ${pkg};

import android.content.pm.ActivityInfo;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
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
      WindowInsetsController c=getWindow().getInsetsController();
      if(c!=null){c.hide(WindowInsets.Type.statusBars()|WindowInsets.Type.navigationBars());c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);}
    } else {
      getWindow().getDecorView().setSystemUiVisibility(5894|1024|512|4096);
    }
  }
}
`;
fs.writeFileSync(file,java);
const manifest='android/app/src/main/AndroidManifest.xml';
let xml=fs.readFileSync(manifest,'utf8');
xml=xml.replace(/android:screenOrientation="[^"]+"/,'android:screenOrientation="landscape"');
if(!xml.includes('android:screenOrientation="landscape"'))xml=xml.replace(/<activity\b/,'<activity android:screenOrientation="landscape"');
fs.writeFileSync(manifest,xml);
console.log('Configured landscape lock, immersive system bars and keep-screen-on.');
