package com.dawantravel;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@MapperScan("com.dawantravel.mapper")
@EnableScheduling
public class DawanTravelApplication {

    public static void main(String[] args) {
        SpringApplication.run(DawanTravelApplication.class, args);
        System.out.println("\n====================================================\n" +
                "  Dawan Travel Backend started at http://localhost:8080/api\n" +
                "  Default admin: admin / admin123\n" +
                "====================================================\n");
    }
}
