import prisma from '../config/db.js';

export const getAllStaff = async (req, res, next) => {
  try {
    const staff = await prisma.staff.findMany({
      orderBy: { id: 'asc' }
    });
    res.json(staff);
  } catch (error) {
    next(error);
  }
};

export const createStaff = async (req, res, next) => {
  try {
    const member = req.body;
    let newId = member.id;
    
    if (!newId) {
      const lastStaff = await prisma.staff.findFirst({
        orderBy: { id: 'desc' }
      });
      let nextNum = 1;
      if (lastStaff) {
        const match = lastStaff.id.match(/\d+/);
        if (match) {
          nextNum = parseInt(match[0], 10) + 1;
        }
      }
      const padding = String(nextNum).padStart(6, '0');
      newId = `MUK${padding}`;
    }

    const newMember = await prisma.staff.create({
      data: {
        id: newId,
        name: member.name,
        photo: member.photo || null,
        department: member.department,
        role: member.role,
        salary: Number(member.salary || 0),
        dateJoined: member.dateJoined || new Date().toISOString().split('T')[0],
        address: member.address,
        city: member.city,
        state: member.state,
        zip: member.zip,
        experience: member.experience,
        email: member.email,
        mobile: member.mobile
      }
    });

    res.status(201).json(newMember);
  } catch (error) {
    next(error);
  }
};

export const updateStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const member = req.body;

    const existing = await prisma.staff.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    const updated = await prisma.staff.update({
      where: { id },
      data: {
        name: member.name !== undefined ? member.name : existing.name,
        photo: member.photo !== undefined ? member.photo : existing.photo,
        department: member.department !== undefined ? member.department : existing.department,
        role: member.role !== undefined ? member.role : existing.role,
        salary: member.salary !== undefined ? Number(member.salary) : existing.salary,
        dateJoined: member.dateJoined !== undefined ? member.dateJoined : existing.dateJoined,
        address: member.address !== undefined ? member.address : existing.address,
        city: member.city !== undefined ? member.city : existing.city,
        state: member.state !== undefined ? member.state : existing.state,
        zip: member.zip !== undefined ? member.zip : existing.zip,
        experience: member.experience !== undefined ? member.experience : existing.experience,
        email: member.email !== undefined ? member.email : existing.email,
        mobile: member.mobile !== undefined ? member.mobile : existing.mobile
      }
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteStaff = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.staff.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    await prisma.staff.delete({ where: { id } });
    res.json({ message: 'Staff member removed successfully' });
  } catch (error) {
    next(error);
  }
};
