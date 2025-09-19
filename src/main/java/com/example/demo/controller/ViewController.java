package com.example.demo.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ViewController {

    @GetMapping("/")
    public String home() {
        return "index"; // This will serve src/main/resources/templates/index.html
    }

    @GetMapping("/register")
    public String register() {
        return "register.html"; // src/main/resources/templates/register.html
    }

    @GetMapping("/login")
    public String login() {
        return "login"; // src/main/resources/templates/login.html
    }

    @GetMapping("/home")
    public String dashboard() {
        return "home"; // src/main/resources/templates/home.html
    }
}