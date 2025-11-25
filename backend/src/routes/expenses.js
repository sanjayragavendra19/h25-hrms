const express = require('express');
const multer = require('multer');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');
const { auditLog } = require('../middleware/audit');

const router = express.Router();
const prisma = new PrismaClient();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `receipt-${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

router.get('/', auth, checkPermission('expenses.read'), async (req, res, next) => {
  try {
    let where = {};

    if (req.user.role === 'employee') {
      where.employeeId = req.user.employee.id;
    }

    const expenses = await prisma.expenseClaim.findMany({
      where,
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(expenses);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, checkPermission('expenses.create'), auditLog('create', 'expense'), upload.single('receipt'), async (req, res, next) => {
  try {
    const { amount, description } = req.body;
    const employeeId = req.user.employee.id;

    const expense = await prisma.expenseClaim.create({
      data: {
        employeeId,
        amount: parseFloat(amount),
        description,
        receipt: req.file ? req.file.filename : null
      },
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      }
    });

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, checkPermission('expenses.approve'), auditLog('approve', 'expense'), async (req, res, next) => {
  try {
    const { status, comments } = req.body;

    const expense = await prisma.expenseClaim.update({
      where: { id: req.params.id },
      data: { status, comments },
      include: {
        employee: {
          select: { firstName: true, lastName: true, employeeId: true }
        }
      }
    });

    res.json(expense);
  } catch (error) {
    next(error);
  }
});

module.exports = router;