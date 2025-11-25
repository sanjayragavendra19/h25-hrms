const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');
const { auditLog } = require('../middleware/audit');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', auth, checkPermission('leaves.read'), async (req, res, next) => {
  try {
    let where = {};

    if (req.user.role === 'employee') {
      where.employeeId = req.user.employee.id;
    }

    const leaves = await prisma.leaveRequest.findMany({
      where,
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(leaves);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, checkPermission('leaves.create'), auditLog('create', 'leave'), async (req, res, next) => {
  try {
    const { startDate, endDate, type, reason } = req.body;
    const employeeId = req.user.employee.id;

    const leave = await prisma.leaveRequest.create({
      data: {
        employeeId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        type,
        reason
      },
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      }
    });

    res.status(201).json(leave);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, checkPermission('leaves.approve'), auditLog('approve', 'leave'), async (req, res, next) => {
  try {
    const { status, comments } = req.body;

    const updatedLeave = await prisma.leaveRequest.update({
      where: { id: req.params.id },
      data: { status, comments },
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      }
    });

    res.json(updatedLeave);
  } catch (error) {
    next(error);
  }
});

module.exports = router;