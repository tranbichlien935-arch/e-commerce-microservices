import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;

public class test_hash {
    public static void main(String[] args) throws Exception {
        String accessKey = "klm05TvNCyandv42";
        String secretKey = "at67qH6mk8w5Y1nJd31iJM523h4008K3";
        long amount = 100000;
        String extraData = "";
        String notifyUrl = "http://localhost:8820/payment/momo/notify";
        String orderId = "ORD-987654321";
        String orderInfo = "Thanh toan don hang Dien thoai iPhone 15";
        String partnerCode = "MOMOBKUN20180529";
        String returnUrl = "http://localhost:3000/return";
        String requestId = "aa92ebcd-c981-49ec-91a2-3b0f3cedc5ec";
        String requestType = "captureWallet";

        String rawSignature = "accessKey=" + accessKey
                + "&amount=" + amount
                + "&extraData=" + extraData
                + "&ipnUrl=" + notifyUrl
                + "&orderId=" + orderId
                + "&orderInfo=" + orderInfo
                + "&partnerCode=" + partnerCode
                + "&redirectUrl=" + returnUrl
                + "&requestId=" + requestId
                + "&requestType=" + requestType;

        Mac hmacSHA256 = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKeySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        hmacSHA256.init(secretKeySpec);
        byte[] hash = hmacSHA256.doFinal(rawSignature.getBytes(StandardCharsets.UTF_8));
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) {
                hexString.append('0');
            }
            hexString.append(hex);
        }
        System.out.println("Signature: " + hexString.toString());
        System.out.println("Raw Signature: " + rawSignature);
    }
}
