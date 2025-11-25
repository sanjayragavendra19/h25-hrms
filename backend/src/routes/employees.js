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
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

router.get('/', auth, checkPermission('employees.read'), async (req, res, next) => {
  try {
    if (req.user.role === 'employee') {
      const employee = await prisma.employee.findUnique({
        where: { userId: req.user.id },
        include: {
          user: { select: { email: true, role: true } },
          department: true,
          manager: { select: { firstName: true, lastName: true } }
        }
      });
      return res.json([employee]);
    }

    const employees = await prisma.employee.findMany({
      include: {
        user: { select: { email: true, role: true } },
        department: true,
        manager: { select: { firstName: true, lastName: true } }
      }
    });

    res.json(employees);
  } catch (error) {
    next(error);
  }
});

router.get('/:employeeId', auth, checkPermission('employees.read'), async (req, res, next) => {
  try {
    const employee = await prisma.employee.findUnique({
      where: { id: req.params.employeeId },
      include: {
        user: { select: { email: true, role: true } },
        department: true,
        manager: { select: { firstName: true, lastName: true } }
      }
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, checkPermission('employees.create'), auditLog('create', 'employee'), upload.array('documents'), async (req, res, next) => {
  try {
    const { userId, firstName, lastName, employeeId, phone, departmentId, managerId, baseSalary, allowances, deductions, position } = req.body;

    const documents = req.files ? req.files.map(file => file.filename) : [];

    const employee = await prisma.employee.create({
      data: {
        userId,
        firstName,
        lastName,
        employeeId,
        phone,
        departmentId: departmentId || null,
        managerId: managerId || null,
        baseSalary: parseFloat(baseSalary) || 0,
        allowances: parseFloat(allowances) || 0,
        deductions: parseFloat(deductions) || 0,
        position,
        documents: JSON.stringify(documents)
      },
      include: {
        user: { select: { email: true, role: true } },
        department: true
      }
    });

    res.status(201).json(employee);
  } catch (error) {
    next(error);
  }
});

module.exports = router;