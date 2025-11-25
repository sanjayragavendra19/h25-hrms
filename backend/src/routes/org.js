const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/departments', auth, async (req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        employees: {
          select: { id: true, firstName: true, lastName: true, employeeId: true, position: true }
        }
      }
    });

    res.json(departments);
  } catch (error) {
    next(error);
  }
});

router.get('/chart', auth, async (req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        employees: {
          include: {
            directReports: {
              select: { id: true, firstName: true, lastName: true, employeeId: true, position: true }
            }
          }
        }
      }
    });

    const orgChart = departments.map(dept => ({
      id: dept.id,
      name: dept.name,
      description: dept.description,
      employees: dept.employees.map(emp => ({
        id: emp.id,
        name: `${emp.firstName} ${emp.lastName}`,
        employeeId: emp.employeeId,
        position: emp.position,
        isManager: emp.managerId === null,
        directReports: emp.directReports
      }))
    }));

    res.json(orgChart);
  } catch (error) {
    next(error);
  }
});

module.exports = router;