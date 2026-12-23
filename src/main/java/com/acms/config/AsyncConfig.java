package com.acms.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/** Switches on @Async: such a method runs on a background thread, and its caller does not wait for it. */
@Configuration
@EnableAsync
public class AsyncConfig {
}
