package com.rainbowforest.productcatalogservice.config;

import com.rainbowforest.productcatalogservice.entity.Product;
import com.rainbowforest.productcatalogservice.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner initData(ProductRepository productRepository) {
        return args -> {
            // Xóa sạch dữ liệu cũ để thay đổi hoàn toàn phong cách cửa hàng
            productRepository.deleteAll();

            // 1. Giày Cao Gót Mũi Nhọn Classic
            Product g1 = new Product();
            g1.setProductName("Stiletto Red Passion");
            g1.setPrice(new BigDecimal("125.00"));
            g1.setDiscription("Giày cao gót mũi nhọn màu đỏ quyến rũ, chất liệu da bóng cao cấp, gót nhọn 10cm.");
            g1.setCategory("Classic");
            g1.setAvailability(15);
            g1.setImageUrl("https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=1000");

            // 2. Sandals Cao Gót Quai Mảnh
            Product g2 = new Product();
            g2.setProductName("Elegant Strappy Sandals");
            g2.setPrice(new BigDecimal("98.00"));
            g2.setDiscription("Sandals quai mảnh màu ánh bạc, phù hợp cho các buổi tiệc tối sang trọng.");
            g2.setCategory("Sandals");
            g2.setAvailability(20);
            g2.setImageUrl("https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=1000");

            // 3. Giày Cao Gót Đế Vuông
            Product g3 = new Product();
            g3.setProductName("Chunky Nude Comfort");
            g3.setPrice(new BigDecimal("85.00"));
            g3.setDiscription("Giày cao gót đế vuông chắc chắn, màu nude thanh lịch, dễ dàng di chuyển cả ngày.");
            g3.setCategory("Block Heels");
            g3.setAvailability(30);
            g3.setImageUrl("https://images.unsplash.com/photo-1603189343302-e603f7add05a?auto=format&fit=crop&q=80&w=1000");

            // 4. Giày Đính Đá Luxury
            Product g4 = new Product();
            g4.setProductName("Diamond Luxury Pumps");
            g4.setPrice(new BigDecimal("210.00"));
            g4.setDiscription("Mẫu giày đính đá lấp lánh dành cho cô dâu hoặc các sự kiện đặc biệt nhất.");
            g4.setCategory("Luxury");
            g4.setAvailability(5);
            g4.setImageUrl("https://images.unsplash.com/photo-1515341391456-58b8c50f2019?auto=format&fit=crop&q=80&w=1000");

            // 5. Giày Gót Thấp Kitten Heels
            Product g5 = new Product();
            g5.setProductName("Black Suede Kitten");
            g5.setPrice(new BigDecimal("75.00"));
            g5.setDiscription("Chất liệu da lộn màu đen, gót thấp 5cm vừa vặn cho công sở nhẹ nhàng.");
            g5.setCategory("Kitten Heels");
            g5.setAvailability(50);
            g5.setImageUrl("https://images.unsplash.com/photo-1596702994230-a00ef6956273?auto=format&fit=crop&q=80&w=1000");

            productRepository.save(g1);
            productRepository.save(g2);
            productRepository.save(g3);
            productRepository.save(g4);
            productRepository.save(g5);

            System.out.println(">>> Đã biến hệ thống thành cửa hàng GIÀY CAO GÓT thành công!");
        };
    }
}
