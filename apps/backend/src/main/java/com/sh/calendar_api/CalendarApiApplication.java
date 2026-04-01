package com.sh.calendar_api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class CalendarApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(CalendarApiApplication.class, args);
    }
}
