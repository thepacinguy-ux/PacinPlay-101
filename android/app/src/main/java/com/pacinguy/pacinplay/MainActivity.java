package com.pacinguy.pacinplay;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.security.crypto.EncryptedSharedPreferences;
import androidx.security.crypto.MasterKeys;

import com.getcapacitor.BridgeActivity;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class MainActivity extends BridgeActivity {
    private static final String PREFS = "pacin_entitlements";
    private static final String MASTER = "isMaster";
    private static final String LIFETIME = "isLifetime";
    private static final String EVAL_EXPIRY = "evalExpiry";
    private static final String EVAL_LABEL = "evalLabel";
    private static final String OWNED_PREFIX = "owned_";
    private static final List<String> PRODUCT_IDS = Arrays.asList(
            "pacin_kids", "pacin_vanguard", "pacin_prime", "pacin_family", "pacin_learn",
            "pacin_arcade", "pacin_calm", "pacin_create", "pacin_sports", "pacin_universe_all"
    );

    private SharedPreferences entitlements;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        entitlements = createEncryptedPreferences();
        getBridge().getWebView().addJavascriptInterface(new BillingBridge(), "PacinBilling");
    }

    private SharedPreferences createEncryptedPreferences() {
        try {
            String masterKey = MasterKeys.getOrCreate(MasterKeys.AES256_GCM_SPEC);
            return EncryptedSharedPreferences.create(
                    PREFS,
                    masterKey,
                    this,
                    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
            );
        } catch (Exception error) {
            throw new IllegalStateException("Encrypted entitlement storage unavailable", error);
        }
    }

    private void clearExpiredEvaluation() {
        long expiry = entitlements.getLong(EVAL_EXPIRY, 0L);
        if (expiry > 0L && System.currentTimeMillis() > expiry) {
            entitlements.edit().remove(EVAL_EXPIRY).remove(EVAL_LABEL).apply();
        }
    }

    private String entitlementJson() {
        clearExpiredEvaluation();
        try {
            JSONObject output = new JSONObject();
            output.put("isMaster", entitlements.getBoolean(MASTER, false));
            output.put("isLifetime", entitlements.getBoolean(LIFETIME, false));
            output.put("evalExpiry", entitlements.getLong(EVAL_EXPIRY, 0L));
            output.put("evalLabel", entitlements.getString(EVAL_LABEL, ""));
            JSONArray owned = new JSONArray();
            for (String id : PRODUCT_IDS) {
                if (entitlements.getBoolean(OWNED_PREFIX + id, false)) owned.put(id);
            }
            output.put("owned", owned);
            return output.toString();
        } catch (Exception error) {
            return "{\"isMaster\":false,\"isLifetime\":false,\"evalExpiry\":0,\"evalLabel\":\"\",\"owned\":[]}";
        }
    }

    public class BillingBridge {
        @JavascriptInterface
        public String getEntitlements() {
            return entitlementJson();
        }

        @JavascriptInterface
        public boolean launchPurchase(String productId) {
            return false;
        }

        @JavascriptInterface
        public boolean setEvaluation(long expiryMillis, String label) {
            if (expiryMillis <= System.currentTimeMillis()) return false;
            entitlements.edit().putLong(EVAL_EXPIRY, expiryMillis).putString(EVAL_LABEL, label == null ? "EVAL" : label).apply();
            return true;
        }

        @JavascriptInterface
        public boolean setMasterUnlocked() {
            entitlements.edit().putBoolean(MASTER, true).putBoolean(LIFETIME, true).apply();
            return true;
        }
    }
}
