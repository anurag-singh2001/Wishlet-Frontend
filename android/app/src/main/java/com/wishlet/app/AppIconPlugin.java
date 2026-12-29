package com.wishlet.app;

import android.content.ComponentName;
import android.content.pm.PackageManager;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Logger;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Switches the home-screen icon by enabling one launcher activity-alias and disabling the rest.
 * The new alias is enabled before the old ones are disabled, so there is never zero launchers.
 * Also themes the system launch screen to match.
 */
@CapacitorPlugin(name = "AppIcon")
public class AppIconPlugin extends Plugin {
    private static final String[] NAMES = {
        "Default", "Diwali", "Christmas", "Newyear", "Lohri",
        "Sankranti", "Republicday", "Holi", "Eid"
    };

    /** Icon to switch to when the app leaves the screen; null when there is nothing to do. */
    private volatile String queued;

    private ComponentName component(String name) {
        return new ComponentName(getContext().getPackageName(), "com.wishlet.app.Launcher" + name);
    }

    private boolean isKnown(String name) {
        for (String n : NAMES) if (n.equals(name)) return true;
        return false;
    }

    /** Alias that is enabled now. The manifest default (Default) counts as enabled when unset. */
    private String current() {
        PackageManager pm = getContext().getPackageManager();
        for (String n : NAMES) {
            int state = pm.getComponentEnabledSetting(component(n));
            if (state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) return n;
        }
        return "Default";
    }

    @PluginMethod
    public void setIcon(PluginCall call) {
        String name = call.getString("name");
        if (name == null || !isKnown(name)) {
            call.reject("Unknown icon name");
            return;
        }
        try {
            apply(name);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not switch icon", e);
        }
    }

    private synchronized void apply(String name) {
        PackageManager pm = getContext().getPackageManager();
        pm.setComponentEnabledSetting(
            component(name),
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
            PackageManager.DONT_KILL_APP);
        for (String n : NAMES) {
            if (n.equals(name)) continue;
            pm.setComponentEnabledSetting(
                component(n),
                PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP);
        }
    }

    /** Remembers the icon; handleOnStop switches it, so it doesn't rely on the page still running. */
    @PluginMethod
    public void queueIcon(PluginCall call) {
        String name = call.getString("name");
        if (name == null || !isKnown(name)) {
            call.reject("Unknown icon name");
            return;
        }
        queued = name;
        call.resolve();
    }

    @Override
    protected void handleOnStop() {
        super.handleOnStop();
        String name = queued;
        if (name == null || getActivity().isChangingConfigurations()) return;
        try {
            if (!name.equals(current())) apply(name);
        } catch (Exception e) {
            Logger.error(getLogTag(), "Could not switch icon", e);
        }
    }

    private int splashTheme(String name) {
        switch (name) {
            case "Diwali": return R.style.AppTheme_NoActionBarLaunch_Diwali;
            case "Christmas": return R.style.AppTheme_NoActionBarLaunch_Christmas;
            case "Newyear": return R.style.AppTheme_NoActionBarLaunch_Newyear;
            case "Lohri": return R.style.AppTheme_NoActionBarLaunch_Lohri;
            case "Sankranti": return R.style.AppTheme_NoActionBarLaunch_Sankranti;
            case "Republicday": return R.style.AppTheme_NoActionBarLaunch_Republicday;
            case "Holi": return R.style.AppTheme_NoActionBarLaunch_Holi;
            case "Eid": return R.style.AppTheme_NoActionBarLaunch_Eid;
            default: return R.style.AppTheme_NoActionBarLaunch;
        }
    }

    /** Android remembers this theme and uses it from the next cold start (Android 12+ only). */
    @PluginMethod
    public void setSplash(PluginCall call) {
        String name = call.getString("name");
        if (name == null || !isKnown(name)) {
            call.reject("Unknown splash name");
            return;
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            call.reject("Needs Android 12");
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                getActivity().getSplashScreen().setSplashScreenTheme(splashTheme(name));
                call.resolve();
            } catch (Exception e) {
                call.reject("Could not set splash", e);
            }
        });
    }

    @PluginMethod
    public void getIcon(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("name", current());
        call.resolve(ret);
    }
}
