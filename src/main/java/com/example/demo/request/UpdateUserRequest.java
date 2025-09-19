package com.example.demo.request;
import lombok.Getter; import lombok.Setter;
@Getter @Setter
public class UpdateUserRequest {
  private String name;
  private String phone;
  private String profession;
}
