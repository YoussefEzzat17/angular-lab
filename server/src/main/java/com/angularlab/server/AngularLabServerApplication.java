package com.angularlab.server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
// The nightly cleanup of old analytics events.
@EnableScheduling
public class AngularLabServerApplication {

	public static void main(String[] args) {
		SpringApplication.run(AngularLabServerApplication.class, args);
	}

}
