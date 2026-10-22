package com.pacinguy.universe;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.security.crypto.EncryptedSharedPreferences;
import androidx.security.crypto.MasterKeys;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.BridgeActivity;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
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
    private BillingClient billingClient;
    private final Map<String, ProductDetails> productDetails = new HashMap<>();

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        entitlements = createEncryptedPreferences();
        getBridge().getWebView().addJavascriptInterface(new BillingBridge(), "PacinBilling");
        initBilling();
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

    private void initBilling() {
        billingClient = BillingClient.newBuilder(this)
                .setListener(this::onPurchasesUpdated)
                .enablePendingPurchases()
                .build();
        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(com.android.billingclient.api.BillingResult result) {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    queryProducts();
                    queryPurchases();
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                // BillingClient will reconnect on the next explicit purchase request.
            }
        });
    }

    private void queryProducts() {
        List<QueryProductDetailsParams.Product> products = PRODUCT_IDS.stream()
                .map(id -> QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(id)
                        .setProductType(BillingClient.ProductType.INAPP)
                        .build())
                .collect(java.util.stream.Collectors.toList());
        billingClient.queryProductDetailsAsync(
                QueryProductDetailsParams.newBuilder().setProductList(products).build(),
                (result, details) -> {
                    if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                        productDetails.clear();
                        for (ProductDetails detail : details) productDetails.put(detail.getProductId(), detail);
                    }
                }
        );
    }

    private void queryPurchases() {
        billingClient.queryPurchasesAsync(
                QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
                (result, purchases) -> {
                    if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) handlePurchases(purchases);
                }
        );
    }

    private void onPurchasesUpdated(com.android.billingclient.api.BillingResult result, List<Purchase> purchases) {
        if (result.getResponseCode() == BillingClient.BillingResponseCode.OK && purchases != null) {
            handlePurchases(purchases);
        }
    }

    private void handlePurchases(List<Purchase> purchases) {
        for (Purchase purchase : purchases) {
            if (purchase.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            for (String productId : purchase.getProducts()) {
                entitlements.edit().putBoolean(OWNED_PREFIX + productId, true).apply();
            }
            if (!purchase.isAcknowledged()) {
                billingClient.acknowledgePurchase(
                        com.android.billingclient.api.AcknowledgePurchaseParams.newBuilder()
                                .setPurchaseToken(purchase.getPurchaseToken())
                                .build(),
                        (result) -> { }
                );
            }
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
            ProductDetails detail = productDetails.get(productId);
            if (detail == null || billingClient == null || !billingClient.isReady()) return false;
            BillingFlowParams.ProductDetailsParams params = BillingFlowParams.ProductDetailsParams.newBuilder()
                    .setProductDetails(detail)
                    .build();
            BillingFlowParams flow = BillingFlowParams.newBuilder()
                    .setProductDetailsParamsList(java.util.Collections.singletonList(params))
                    .build();
            billingClient.launchBillingFlow(MainActivity.this, flow);
            return true;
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
