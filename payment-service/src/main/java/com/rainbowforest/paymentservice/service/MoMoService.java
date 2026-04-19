package com.rainbowforest.paymentservice.service;

import com.rainbowforest.paymentservice.config.MoMoConfig;
import com.rainbowforest.paymentservice.dto.PaymentRequestDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class MoMoService {

    @Autowired
    private MoMoConfig moMoConfig;

    private static final String HMAC_SHA256 = "HmacSHA256";

    public String createPaymentUrl(PaymentRequestDTO request) {
        try {
            String requestId = UUID.randomUUID().toString();
            String orderId = request.getOrderId();
            long amount = request.getAmount();
            String orderInfo = request.getOrderInfo();
            String returnUrl = moMoConfig.getReturnUrl();
            String notifyUrl = moMoConfig.getNotifyUrl();
            String requestType = "captureWallet";
            String extraData = "";

            String rawSignature = "accessKey=" + moMoConfig.getAccessKey()
                    + "&amount=" + amount
                    + "&extraData=" + extraData
                    + "&ipnUrl=" + notifyUrl
                    + "&orderId=" + orderId
                    + "&orderInfo=" + orderInfo
                    + "&partnerCode=" + moMoConfig.getPartnerCode()
                    + "&redirectUrl=" + returnUrl
                    + "&requestId=" + requestId
                    + "&requestType=" + requestType;

            String signature = signHmacSHA256(rawSignature, moMoConfig.getSecretKey());

            System.out.println("========== MOMO DEBUG ==========");
            System.out.println("AccessKey loaded: " + moMoConfig.getAccessKey());
            System.out.println("SecretKey loaded: " + moMoConfig.getSecretKey());
            System.out.println("PartnerCode loaded: " + moMoConfig.getPartnerCode());
            System.out.println("Raw Signature: " + rawSignature);
            System.out.println("Generated Signature: " + signature);
            System.out.println("========== MOMO DEBUG ==========");

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("partnerCode", moMoConfig.getPartnerCode());
            requestBody.put("partnerName", "Test Store");
            requestBody.put("storeId", "MomoTestStore");
            requestBody.put("requestId", requestId);
            requestBody.put("amount", amount);
            requestBody.put("orderId", orderId);
            requestBody.put("orderInfo", orderInfo);
            requestBody.put("redirectUrl", returnUrl);
            requestBody.put("ipnUrl", notifyUrl);
            requestBody.put("lang", "vi");
            requestBody.put("extraData", extraData);
            requestBody.put("requestType", requestType);
            requestBody.put("signature", signature);

            if (moMoConfig.getEndpoint() == null || moMoConfig.getEndpoint().isEmpty()) {
                // Returns a mock payload or a warning if endpoint isn't set yet
                return "MOMO_ENDPOINT_NOT_CONFIGURED_YET";
            }

            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(moMoConfig.getEndpoint(), entity, Map.class);
            if (response.getBody() != null && response.getBody().containsKey("payUrl")) {
                return response.getBody().get("payUrl").toString();
            }
            
            return null;
            
        } catch (org.springframework.web.client.HttpStatusCodeException e) {
            e.printStackTrace();
            return "MoMo Error: " + e.getResponseBodyAsString();
        } catch (Exception e) {
            e.printStackTrace();
            return "Exception: " + e.getMessage();
        }
    }

    private String signHmacSHA256(String data, String secretKey) throws Exception {
        Mac hmacSHA256 = Mac.getInstance(HMAC_SHA256);
        SecretKeySpec secretKeySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), HMAC_SHA256);
        hmacSHA256.init(secretKeySpec);
        byte[] hash = hmacSHA256.doFinal(data.getBytes(StandardCharsets.UTF_8));
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) {
                hexString.append('0');
            }
            hexString.append(hex);
        }
        return hexString.toString();
    }
}
