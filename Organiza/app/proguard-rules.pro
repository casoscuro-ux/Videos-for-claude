# Métodos llamados desde JavaScript: no deben renombrarse ni eliminarse.
-keepclassmembers class com.organiza.app.Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
