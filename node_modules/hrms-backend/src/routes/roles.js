const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');
const { auditLog } = require('../middleware/audit');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', auth, checkPermission('roles.manage'), async (req, res, next) => {
  try {
    const roles = await prisma.role.findMany({
      include: {
        permissions: {
          include: {
            permission: true
          }
        }
      }
    });
    res.json(roles);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, checkPermission('roles.manage'), auditLog('create', 'role'), async (req, res, next) => {
  try {
    const { name, description, permissionIds } = req.body;
    
    const role = await prisma.role.create({
      data: {
        name,
        description,
        permissions: {
          create: permissionIds.map(id => ({ permissionId: id }))
        }
      },
      include: {
        permissions: {
          include: {
            permission: true
          }
        }
      }
    });
    
    res.json(role);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, checkPermission('roles.manage'), auditLog('update', 'role'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, permissionIds } = req.body;
    
    await prisma.rolePermission.deleteMany({
      where: { roleId: id }
    });
    
    const role = await prisma.role.update({
      where: { id },
      data: {
        name,
        description,
        permissions: {
          create: permissionIds.map(permId => ({ permissionId: permId }))
        }
      },
      include: {
        permissions: {
          include: {
            permission: true
          }
        }
      }
    });
    
    res.json(role);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, checkPermission('roles.manage'), auditLog('delete', 'role'), async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const role = await prisma.role.findUnique({ where: { id } });
    if (['admin', 'manager', 'employee'].includes(role.name)) {
      return res.status(400).json({ error: 'Cannot delete default roles' });
    }
    
    await prisma.role.delete({ where: { id } });
    res.json({ message: 'Role deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;