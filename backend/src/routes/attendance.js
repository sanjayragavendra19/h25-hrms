const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');
const { auditLog } = require('../middleware/audit');

const router = express.Router();
const prisma = new PrismaClient();

router.post('/clock', auth, checkPermission('attendance.clock'), auditLog('clock', 'attendance'), async (req, res, next) => {
  try {
    const { action } = req.body;
    const employeeId = req.user.employee.id;
    const today = new Date().toISOString().split('T')[0];

    let attendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    });

    if (action === 'in') {
      if (attendance && attendance.clockIn && !attendance.clockOut) {
        return res.status(400).json({ error: 'Already clocked in' });
      }

      if (!attendance) {
        attendance = await prisma.attendance.create({
          data: {
            employeeId,
            date: today,
            clockIn: new Date()
          }
        });
      } else {
        attendance = await prisma.attendance.update({
          where: { id: attendance.id },
          data: { clockIn: new Date(), clockOut: null }
        });
      }
    } else if (action === 'out') {
      if (!attendance || !attendance.clockIn) {
        return res.status(400).json({ error: 'Must clock in first' });
      }

      if (attendance.clockOut) {
        return res.status(400).json({ error: 'Already clocked out' });
      }

      attendance = await prisma.attendance.update({
        where: { id: attendance.id },
        data: { clockOut: new Date() }
      });
    }

    res.json(attendance);
  } catch (error) {
    next(error);
  }
});

router.get('/', auth, checkPermission('attendance.read'), async (req, res, next) => {
  try {
    const { employeeId, from, to } = req.query;
    
    let targetEmployeeId = employeeId || req.user.employee.id;

    if (req.user.role === 'employee' && targetEmployeeId !== req.user.employee.id) {
      return res.status(403).json({ error: 'Cannot access other employee attendance' });
    }

    const where = { employeeId: targetEmployeeId };
    
    if (from && to) {
      where.date = {
        gte: from,
        lte: to
      };
    }

    const attendance = await prisma.attendance.findMany({
      where,
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      },
      orderBy: { date: 'desc' }
    });

    res.json(attendance);
  } catch (error) {
    next(error);
  }
});

router.get('/status', auth, checkPermission('attendance.read'), async (req, res, next) => {
  try {
    const employeeId = req.user.employee.id;
    const today = new Date().toISOString().split('T')[0];

    const attendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    });

    const status = {
      isClockedIn: attendance && attendance.clockIn && !attendance.clockOut,
      clockIn: attendance?.clockIn,
      clockOut: attendance?.clockOut
    };

    res.json(status);
  } catch (error) {
    next(error);
  }
});

module.exports = router;