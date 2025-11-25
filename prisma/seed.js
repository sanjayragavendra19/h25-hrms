const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Create permissions
  const permissions = [
    { key: 'employees.create', name: 'Create Employee', description: 'Create new employee records' },
    { key: 'employees.read', name: 'Read Employee', description: 'View employee records' },
    { key: 'employees.update', name: 'Update Employee', description: 'Update employee records' },
    { key: 'employees.delete', name: 'Delete Employee', description: 'Delete employee records' },
    { key: 'attendance.clock', name: 'Clock Attendance', description: 'Clock in/out attendance' },
    { key: 'attendance.read', name: 'Read Attendance', description: 'View attendance records' },
    { key: 'leaves.create', name: 'Create Leave', description: 'Create leave requests' },
    { key: 'leaves.read', name: 'Read Leave', description: 'View leave requests' },
    { key: 'leaves.approve', name: 'Approve Leave', description: 'Approve/reject leave requests' },
    { key: 'payroll.run', name: 'Run Payroll', description: 'Process payroll' },
    { key: 'payroll.read', name: 'Read Payroll', description: 'View payroll records' },
    { key: 'expenses.create', name: 'Create Expense', description: 'Create expense claims' },
    { key: 'expenses.read', name: 'Read Expense', description: 'View expense claims' },
    { key: 'expenses.approve', name: 'Approve Expense', description: 'Approve/reject expense claims' },
    { key: 'reviews.create', name: 'Create Review', description: 'Create performance reviews' },
    { key: 'reviews.read', name: 'Read Review', description: 'View performance reviews' },
    { key: 'reports.read', name: 'Read Reports', description: 'View reports and analytics' },
    { key: 'roles.manage', name: 'Manage Roles', description: 'Manage roles and permissions' }
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { key: perm.key },
      update: {},
      create: perm
    });
  }

  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin', description: 'Administrator with full access' }
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'manager' },
    update: {},
    create: { name: 'manager', description: 'Manager with limited access' }
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: 'employee' },
    update: {},
    create: { name: 'employee', description: 'Employee with basic access' }
  });

  // Assign all permissions to admin
  const allPermissions = await prisma.permission.findMany();
  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: perm.id }
    });
  }

  // Assign manager permissions
  const managerPermKeys = ['employees.read', 'employees.update', 'attendance.read', 'leaves.read', 'leaves.approve', 'payroll.read', 'expenses.read', 'expenses.approve', 'reviews.create', 'reviews.read', 'reports.read'];
  for (const key of managerPermKeys) {
    const perm = await prisma.permission.findUnique({ where: { key } });
    if (perm) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: managerRole.id, permissionId: perm.id } },
        update: {},
        create: { roleId: managerRole.id, permissionId: perm.id }
      });
    }
  }

  // Assign employee permissions
  const employeePermKeys = ['attendance.clock', 'attendance.read', 'leaves.create', 'leaves.read', 'expenses.create', 'expenses.read', 'reviews.read'];
  for (const key of employeePermKeys) {
    const perm = await prisma.permission.findUnique({ where: { key } });
    if (perm) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: employeeRole.id, permissionId: perm.id } },
        update: {},
        create: { roleId: employeeRole.id, permissionId: perm.id }
      });
    }
  }

  // Create departments
  const engineering = await prisma.department.upsert({
    where: { name: 'Engineering' },
    update: {},
    create: { name: 'Engineering', description: 'Software development team' }
  });

  const hr = await prisma.department.upsert({
    where: { name: 'Human Resources' },
    update: {},
    create: { name: 'Human Resources', description: 'HR team' }
  });

  // Create users with roles
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@company.test' },
    update: {},
    create: {
      email: 'admin@company.test',
      password: await bcrypt.hash('AdminPass123!', 10),
      roleId: adminRole.id
    }
  });

  const managerUser = await prisma.user.upsert({
    where: { email: 'manager@company.test' },
    update: {},
    create: {
      email: 'manager@company.test',
      password: await bcrypt.hash('ManagerPass123!', 10),
      roleId: managerRole.id
    }
  });

  const employee1User = await prisma.user.upsert({
    where: { email: 'employee1@company.test' },
    update: {},
    create: {
      email: 'employee1@company.test',
      password: await bcrypt.hash('Employee1Pass', 10),
      roleId: employeeRole.id
    }
  });

  const employee2User = await prisma.user.upsert({
    where: { email: 'employee2@company.test' },
    update: {},
    create: {
      email: 'employee2@company.test',
      password: await bcrypt.hash('Employee2Pass', 10),
      roleId: employeeRole.id
    }
  });

  // Create employee records
  await prisma.employee.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      userId: adminUser.id,
      firstName: 'Admin',
      lastName: 'User',
      employeeId: 'EMP001',
      phone: '+1234567890',
      departmentId: hr.id,
      position: 'System Administrator',
      baseSalary: 100000,
      allowances: 10000,
      deductions: 5000
    }
  });

  const managerEmployee = await prisma.employee.upsert({
    where: { userId: managerUser.id },
    update: {},
    create: {
      userId: managerUser.id,
      firstName: 'Manager',
      lastName: 'User',
      employeeId: 'EMP002',
      phone: '+1234567891',
      departmentId: engineering.id,
      position: 'Engineering Manager',
      baseSalary: 90000,
      allowances: 8000,
      deductions: 4000
    }
  });

  await prisma.employee.upsert({
    where: { userId: employee1User.id },
    update: {},
    create: {
      userId: employee1User.id,
      firstName: 'John',
      lastName: 'Doe',
      employeeId: 'EMP003',
      phone: '+1234567892',
      departmentId: engineering.id,
      managerId: managerEmployee.id,
      position: 'Software Developer',
      baseSalary: 70000,
      allowances: 5000,
      deductions: 3000
    }
  });

  await prisma.employee.upsert({
    where: { userId: employee2User.id },
    update: {},
    create: {
      userId: employee2User.id,
      firstName: 'Jane',
      lastName: 'Smith',
      employeeId: 'EMP004',
      phone: '+1234567893',
      departmentId: engineering.id,
      managerId: managerEmployee.id,
      position: 'Software Developer',
      baseSalary: 72000,
      allowances: 5200,
      deductions: 3100
    }
  });

  console.log('Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });