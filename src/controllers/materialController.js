import prisma from '../config/db.js';

export const getAllMaterials = async (req, res, next) => {
  try {
    const materials = await prisma.material.findMany({
      orderBy: { id: 'asc' }
    });
    res.json(materials);
  } catch (error) {
    next(error);
  }
};

export const createMaterial = async (req, res, next) => {
  try {
    const mat = req.body;
    let count = await prisma.material.count();
    let padding = String(count + 1).padStart(3, '0');
    let newId = mat.id || `MAT-${padding}`;
    if (!mat.id) {
      while (await prisma.material.findUnique({ where: { id: newId } })) {
        count++;
        padding = String(count + 1).padStart(3, '0');
        newId = `MAT-${padding}`;
      }
    }

    let images = [];
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => `${backendUrl}/uploads/${file.filename}`);
    } else if (mat.images) {
      images = Array.isArray(mat.images) ? mat.images : [mat.images];
    }

    const newMat = await prisma.material.create({
      data: {
        id: newId,
        name: mat.name,
        quantity: Number(mat.quantity || 0),
        version: mat.version,
        price: Number(mat.price || 0.0),
        images: images,
        salesCount: Number(mat.salesCount || 0)
      }
    });
    res.status(201).json(newMat);
  } catch (error) {
    next(error);
  }
};

export const updateMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const mat = req.body;
    
    let images = undefined;
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => `${backendUrl}/uploads/${file.filename}`);
    } else if (mat.images) {
      images = Array.isArray(mat.images) ? mat.images : [mat.images];
    }

    const updated = await prisma.material.update({
      where: { id },
      data: {
        name: mat.name,
        quantity: mat.quantity !== undefined ? Number(mat.quantity) : undefined,
        version: mat.version,
        price: mat.price !== undefined ? Number(mat.price) : undefined,
        ...(images !== undefined && { images }),
        salesCount: mat.salesCount !== undefined ? Number(mat.salesCount) : undefined
      }
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.material.delete({ where: { id } });
    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getAllSales = async (req, res, next) => {
  try {
    const sales = await prisma.materialSale.findMany({
      orderBy: { id: 'asc' }
    });
    res.json(sales);
  } catch (error) {
    next(error);
  }
};

export const recordMaterialSale = async (req, res, next) => {
  try {
    const sale = req.body;
    let count = await prisma.materialSale.count();
    let invId = sale.id || `INV-${1000 + count + 1}`;
    if (!sale.id) {
      while (await prisma.materialSale.findUnique({ where: { id: invId } })) {
        count++;
        invId = `INV-${1000 + count + 1}`;
      }
    }

    const student = await prisma.student.findUnique({ where: { id: sale.studentId } });
    const studentName = student ? student.name : (sale.studentName || 'Unknown Student');

    if (sale.items && Array.isArray(sale.items)) {
       const combinedNames = sale.items.map(item => item.materialName).join('\n');
       const totalQty = sale.items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
       const firstMatId = sale.items[0].materialId;

       const updates = sale.items.map(item => 
         prisma.material.update({
           where: { id: item.materialId },
           data: {
             quantity: { decrement: Number(item.quantity || 1) },
             salesCount: { increment: Number(item.quantity || 1) }
           }
         })
       );

       const [newSale] = await prisma.$transaction([
         prisma.materialSale.create({
           data: {
             id: invId,
             date: sale.date || new Date().toISOString().split('T')[0],
             materialId: firstMatId,
             materialName: combinedNames,
             quantity: totalQty,
             price: Number(sale.items[0].price),
             total: Number(sale.total || sale.items.reduce((sum, it) => sum + Number(it.price || 0), 0)),
             studentId: sale.studentId,
             studentName: studentName
           }
         }),
         ...updates
       ]);
       return res.status(201).json(newSale);
    }

    const material = await prisma.material.findUnique({ where: { id: sale.materialId } });
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    const qty = Number(sale.quantity || 1);
    const price = Number(sale.price || material.price);
    const total = qty * price;

    const [newSale] = await prisma.$transaction([
      prisma.materialSale.create({
        data: {
          id: invId,
          date: sale.date || new Date().toISOString().split('T')[0],
          materialId: sale.materialId,
          materialName: material.name,
          quantity: qty,
          price: price,
          total: total,
          studentId: sale.studentId,
          studentName: studentName
        }
      }),
      prisma.material.update({
        where: { id: sale.materialId },
        data: {
          quantity: { decrement: qty },
          salesCount: { increment: qty }
        }
      })
    ]);

    res.status(201).json(newSale);
  } catch (error) {
    next(error);
  }
};
