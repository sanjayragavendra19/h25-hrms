const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', auth, async (req, res, next) => {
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

router.post('/', auth, async (req, res, next) => {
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

router.put('/:id', auth, authorize('admin', 'manager'), async (req, res, next) => {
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