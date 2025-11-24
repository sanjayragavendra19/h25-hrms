# H25 HRMS Platform

## Human Resource Management System - Core Foundation

A foundational HRMS platform providing essential organizational structure, employee management, and role-based access control for small to medium-sized organizations.

## 🏗️ Architecture Overview

This project provides core mock data for HRMS foundation, featuring:

- **Organizational Structure**: Multi-level hierarchy with departments, teams, and reporting relationships
- **Role-Based Access Control (RBAC)**: Comprehensive permissions system with 8 distinct roles
- **Employee Management**: Complete employee profiles with personal details and organizational assignments

## 📊 Mock Data Structure

### Core Data Files

| File | Description | Records | Key Features |
|------|-------------|---------|--------------|
| `departments.json` | Department structure and hierarchies | 6 departments | Budgets, headcounts, sub-departments |
| `organization-structure.json` | Company hierarchy and reporting chains | Complete org chart | Leadership structure, team assignments |
| `roles-permissions.json` | RBAC system with permissions | 8 roles, 200+ permissions | Granular access control, role assignments |
| `employees.json` | Complete employee profiles | 35 employees | Personal info, roles, managers, salaries |

### Key Relationships

```
Organization Structure → Departments → Employees → Roles & Permissions
```

## 🎯 Core Features

### Employee Management
- **Employee Profiles**: Complete employee information with personal details, contact information, and employment data
- **Organizational Structure**: Hierarchical relationships, department assignments, and reporting lines
- **Manager Relationships**: Direct report structures and approval chains

### Department Structure
- **Department Hierarchy**: Multi-level department organization with sub-departments
- **Budget Management**: Department-level budget allocation and headcount tracking
- **Team Organization**: Department-based team structures and assignments

### Role-Based Access Control
- **Permission System**: Granular permissions for different user roles
- **Role Hierarchy**: 8 distinct roles from Super Admin to basic Employee access
- **Access Control**: Department-level and organization-wide permission management


## 📄 License

This mock data is provided for educational and hackathon purposes. Use freely in your HRMS development projects.
