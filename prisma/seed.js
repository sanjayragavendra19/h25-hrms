const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const engineering = await prisma.department.create({
    data: {
      name: 'Engineering',
      description: 'Software development'
    }
  });

  const hr = await prisma.department.create({
    data: {
      name: 'Human Resources',
      description: 'People operations'
    }
  });

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@company.test',
      password: await bcrypt.hash('AdminPass123!', 10),
      role: 'admin'
    }
  });

  const adminEmployee = await prisma.employee.create({
    data: {
      userId: adminUser.id,
      firstName: 'Admin',
      lastName: 'User',
      employeeId: 'EMP001',
      departmentId: hr.id,
      baseSalary: 120000,
      allowances: 5000,
      position: 'HR Director'
    }
  });

  const managerUser = await prisma.user.create({
    data: {
      email: 'manager@company.test',
      password: await bcrypt.hash('ManagerPass123!', 10),
      role: 'manager'
    }
  });

  const managerEmployee = await prisma.employee.create({
    data: {
      userId: managerUser.id,
      firstName: 'John',
      lastName: 'Manager',
      employeeId: 'EMP002',
      departmentId: engineering.id,
      baseSalary: 100000,
      allowances: 3000,
      position: 'Engineering Manager'
    }
  });

  const employee1User = await prisma.user.create({
    data: {
      email: 'employee1@company.test',
      password: await bcrypt.hash('Employee1Pass', 10),
      role: 'employee'
    }
  });

  await prisma.employee.create({
    data: {
      userId: employee1User.id,
      firstName: 'Alice',
      lastName: 'Developer',
      employeeId: 'EMP003',
      departmentId: engineering.id,
      managerId: managerEmployee.id,
      baseSalary: 80000,
      allowances: 2000,
      position: 'Senior Developer'
    }
  });

  const employee2User = await prisma.user.create({
    data: {
      email: 'employee2@company.test',
      password: await bcrypt.hash('Employee2Pass', 10),
      role: 'employee'
    }
  });

  await prisma.employee.create({
    data: {
      userId: employee2User.id,
      firstName: 'Bob',
      lastName: 'Designer',
      employeeId: 'EMP004',
      departmentId: engineering.id,
      managerId: managerEmployee.id,
      baseSalary: 75000,
      allowances: 1500,
      position: 'UI/UX Designer'
    }
  });

  await prisma.department.update({
    where: { id: hr.id },
    data: { managerId: adminEmployee.id }
  });

  await prisma.department.update({
    where: { id: engineering.id },
    data: { managerId: managerEmployee.id }
  });

  console.log('Seed data created successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });