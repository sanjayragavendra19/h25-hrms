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

    const reviews = await prisma.performanceReview.findMany({
      where,
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(reviews);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { employeeId, period, goals, rating, comments } = req.body;

    const review = await prisma.performanceReview.create({
      data: {
        employeeId,
        reviewerId: req.user.employee.id,
        period,
        goals,
        rating: parseInt(rating),
        comments
      },
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      }
    });

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
});

module.exports = router;