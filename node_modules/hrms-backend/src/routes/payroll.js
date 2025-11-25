const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');
const { auditLog } = require('../middleware/audit');
const { calculatePayroll } = require('../services/payrollService');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/:employeeId/:year/:month', auth, checkPermission('payroll.read'), async (req, res, next) => {
  try {
    const { employeeId, year, month } = req.params;

    const employee = await prisma.employee.findUnique({
      where: { id: employeeId }
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    let payrollRecord = await prisma.payrollRecord.findUnique({
      where: {
        employeeId_month_year: {
          employeeId,
          month: parseInt(month),
          year: parseInt(year)
        }
      }
    });

    if (!payrollRecord) {
      const payrollData = calculatePayroll(employee, parseInt(month), parseInt(year));

      payrollRecord = await prisma.payrollRecord.create({
        data: {
          employeeId,
          month: parseInt(month),
          year: parseInt(year),
          ...payrollData
        }
      });
    }

    res.json({
      employee: {
        name: `${employee.firstName} ${employee.lastName}`,
        employeeId: employee.employeeId,
        position: employee.position
      },
      payroll: payrollRecord,
      period: `${year}-${month.toString().padStart(2, '0')}`
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', auth, checkPermission('payroll.read'), async (req, res, next) => {
  try {
    const payrollRecords = await prisma.payrollRecord.findMany({
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true, position: true }
        }
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }]
    });

    res.json(payrollRecords);
  } catch (error) {
    next(error);
  }
});

module.exports = router;