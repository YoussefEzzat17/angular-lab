package com.angularlab.server;

import org.springframework.boot.SpringApplication;

public class TestAngularLabServerApplication {

	public static void main(String[] args) {
		SpringApplication.from(AngularLabServerApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
