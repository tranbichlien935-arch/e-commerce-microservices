package com.rainbowforest.userservice.service;

import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.entity.UserRole;
import com.rainbowforest.userservice.repository.UserRepository;
import com.rainbowforest.userservice.repository.UserRoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserRoleRepository userRoleRepository;

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    @Override
    public User getUserByName(String userName) {
        return userRepository.findByUserName(userName);
    }

    @Override
    public User saveUser(User user) {
        user.setActive(1);
        
        // Robust role check: Use provided role name or default to ROLE_USER
        String requestedRole = "ROLE_USER";
        if (user.getRole() != null && user.getRole().getRoleName() != null && !user.getRole().getRoleName().trim().isEmpty()) {
            requestedRole = user.getRole().getRoleName();
        }

        UserRole role = userRoleRepository.findUserRoleByRoleName(requestedRole);
        if (role == null) {
            role = new UserRole();
            role.setRoleName(requestedRole);
            role = userRoleRepository.save(role);
        }
        user.setRole(role);
        
        if (user.getUserDetails() != null) {
            user.getUserDetails().setUser(user);
        }
        return userRepository.save(user);
    }

    @Override
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    @Override
    public User updateUser(User user) {
        return userRepository.save(user);
    }
}
