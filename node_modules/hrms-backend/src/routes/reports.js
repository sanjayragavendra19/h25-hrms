const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/summary', auth, checkPermission('reports.read'), async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const headcount = await prisma.employee.count();

    const activeToday = await prisma.attendance.count({
      where: {
        date: today,
        clockIn: { not: null },
        clockOut: null
      }
    });

    const absentToday = headcount - await prisma.attendance.count({
      where: {
        date: today,
        clockIn: { not: null }
      }
    });

    const payrollExpense = await prisma.payrollRecord.aggregate({
      where: {
        month: currentMonth,
        year: currentYear
      },
      _sum: {
        grossPay: true
      }
    });

    res.json({
      headcount,
      activeToday,
      absentToday,
      payrollExpenseThisMonth: payrollExpense._sum.grossPay || 0,
      avgLeaveDays: 5
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;