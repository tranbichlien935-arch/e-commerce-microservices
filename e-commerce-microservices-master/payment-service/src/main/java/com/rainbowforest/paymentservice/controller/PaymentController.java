package com.rainbowforest.paymentservice.controller;

import com.rainbowforest.paymentservice.entity.Payment;
import com.rainbowforest.paymentservice.service.PaymentService;
import com.rainbowforest.paymentservice.dto.PaymentRequestDTO;
import com.rainbowforest.paymentservice.service.MoMoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/payment")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private MoMoService moMoService;

    @PostMapping("/momo/create")
    public ResponseEntity<String> createMoMoPayment(@RequestBody PaymentRequestDTO request) {
        String payUrl = moMoService.createPaymentUrl(request);
        if (payUrl == null || payUrl.equals("MOMO_ENDPOINT_NOT_CONFIGURED_YET")) {
            return new ResponseEntity<>("Chưa cấu hình Endpoint hoặc quá trình tạo lỗi: " + request.getOrderId(), HttpStatus.BAD_REQUEST);
        } else if (payUrl.startsWith("MoMo Error:") || payUrl.startsWith("Exception:")) {
            return new ResponseEntity<>(payUrl, HttpStatus.BAD_REQUEST);
        }
        return new ResponseEntity<>(payUrl, HttpStatus.OK);
    }

    @PostMapping("/save")
    public ResponseEntity<Payment> save(@RequestBody Payment payment) {
        if(payment.getPaymentDate() == null) {
            payment.setPaymentDate(LocalDateTime.now());
        }
        Payment savedPayment = paymentService.savePayment(payment);
        return new ResponseEntity<>(savedPayment, HttpStatus.CREATED);
    }

    @PostMapping("/momo/notify")
    public ResponseEntity<Void> handleMoMoNotify(@RequestBody Map<String, Object> payload) {
        System.out.println("========== MOMO IPN RECEIVED ==========");
        System.out.println("Payload: " + payload);
        
        String orderId = (String) payload.get("orderId");
        Object amountObj = payload.get("amount");
        Double amount = amountObj instanceof Integer ? ((Integer) amountObj).doubleValue() : (Double) amountObj;
        Integer resultCode = (Integer) payload.get("resultCode");
        String message = (String) payload.get("message");

        Payment payment = new Payment();
        payment.setOrderId(orderId);
        payment.setAmount(amount);
        payment.setPaymentDate(LocalDateTime.now());
        
        if (resultCode != null && resultCode == 0) {
            payment.setStatus("COMPLETED");
            System.out.println("Payment Successful for Order: " + orderId);
        } else {
            payment.setStatus("FAILED");
            System.out.println("Payment Failed for Order: " + orderId + ". Error: " + message);
        }

        paymentService.savePayment(payment);
        System.out.println("=======================================");
        
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @GetMapping("/test")
    public ResponseEntity<List<Payment>> test() {
        List<Payment> payments = paymentService.findAll();
        return new ResponseEntity<>(payments, HttpStatus.OK);
    }
}
