import express from 'express';
import pool from '../db/pool.js';

const router = express.Router();

// POST /api/v1/students — Add a new student
router.post('/', async (req, res, next) => {
  try {
    const { id, name } = req.body ?? {};
    const studentId = id !== undefined ? String(id).trim() : '';
    const trimmedName = typeof name === 'string' ? name.trim() : '';

    if (!studentId || !trimmedName) {
      return res.status(400).json({ error: 'Both id and name are required' });
    }

    const { rows } = await pool.query(
      `INSERT INTO students (id, name)
       VALUES ($1, $2)
       RETURNING id, name, created_at`,
      [studentId, trimmedName]
    );

    return res.status(201).json({
      message: 'Added new student',
      student: rows[0],
    });
  } catch (err) {
    // PostgreSQL unique_violation
    if (err.code === '23505') {
      return res.status(409).json({ error: `Student with id ${req.body?.id} already exists` });
    }
    // PostgreSQL check_violation (e.g., blank name)
    if (err.code === '23514') {
      return res.status(400).json({ error: 'Invalid student data' });
    }
    return next(err);
  }
});

// GET /api/v1/students — Get all students
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, created_at FROM students ORDER BY id ASC'
    );

    return res.status(200).json({ students: rows });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/students/:id — Get a student by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      'SELECT id, name, created_at FROM students WHERE id = $1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: `Student with id ${id} not found` });
    }

    return res.status(200).json({ student: rows[0] });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/v1/students/:id — Update an existing student
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body ?? {};
    const trimmedName = typeof name === 'string' ? name.trim() : '';

    if (!trimmedName) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const { rows } = await pool.query(
      `UPDATE students
       SET name = $1
       WHERE id = $2
       RETURNING id, name, created_at`,
      [trimmedName, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: `Student with id ${id} not found` });
    }

    return res.status(200).json({
      message: `Updated student ${id}`,
      student: rows[0],
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/v1/students/:id — Delete a student record
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `DELETE FROM students
       WHERE id = $1
       RETURNING id, name, created_at`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: `Student with id ${id} not found` });
    }

    return res.status(200).json({
      message: `Deleted student ${id}`,
      student: rows[0],
    });
  } catch (err) {
    return next(err);
  }
});

export default router;


// import express from 'express';
// import db from '../db/db.json' with { type: 'json' };

// const router = express.Router();

// // Normalize db.students into a mutable object keyed by string ID
// const students =
//   db && db.students && typeof db.students === 'object' && !Array.isArray(db.students)
//     ? { ...db.students }
//     : {};

// // POST /api/v1/students — Add a new student
// router.post('/', (req, res, next) => {
//   try {
//     const { id, name } = req.body ?? {};
//     const studentId = id !== undefined ? String(id).trim() : '';
//     const trimmedName = typeof name === 'string' ? name.trim() : '';

//     if (!studentId || !trimmedName) {
//       return res.status(400).json({ error: 'Both id and name are required' });
//     }

//     if (Object.prototype.hasOwnProperty.call(students, studentId)) {
//       return res.status(409).json({ error: `Student with id ${studentId} already exists` });
//     }

//     students[studentId] = { name: trimmedName };
//     return res.status(201).json({
//       message: 'Added new student',
//       student: { id: studentId, name: trimmedName },
//     });
//   } catch (err) {
//     return next(err);
//   }
// });

// // GET /api/v1/students — Get all students
// router.get('/', (req, res, next) => {
//   try {
//     return res.status(200).json({ students });
//   } catch (err) {
//     return next(err);
//   }
// });

// // GET /api/v1/students/:id — Get a student by ID
// router.get('/:id', (req, res, next) => {
//   try {
//     const { id } = req.params;

//     if (!Object.prototype.hasOwnProperty.call(students, id)) {
//       return res.status(404).json({ error: `Student with id ${id} not found` });
//     }

//     return res.status(200).json({
//       student: { id, ...students[id] },
//     });
//   } catch (err) {
//     return next(err);
//   }
// });

// // PUT /api/v1/students/:id — Update an existing student
// router.put('/:id', (req, res, next) => {
//   try {
//     const { id } = req.params;
//     const { name } = req.body ?? {};
//     const trimmedName = typeof name === 'string' ? name.trim() : '';

//     if (!Object.prototype.hasOwnProperty.call(students, id)) {
//       return res.status(404).json({ error: `Student with id ${id} not found` });
//     }

//     if (!trimmedName) {
//       return res.status(400).json({ error: 'Name is required' });
//     }

//     students[id] = { name: trimmedName };
//     return res.status(200).json({
//       message: `Updated student ${id}`,
//       student: { id, ...students[id] },
//     });
//   } catch (err) {
//     return next(err);
//   }
// });

// // DELETE /api/v1/students/:id — Delete a student record
// router.delete('/:id', (req, res, next) => {
//   try {
//     const { id } = req.params;

//     if (!Object.prototype.hasOwnProperty.call(students, id)) {
//       return res.status(404).json({ error: `Student with id ${id} not found` });
//     }

//     const deleted = { id, ...students[id] };
//     delete students[id];

//     return res.status(200).json({
//       message: `Deleted student ${id}`,
//       student: deleted,
//     });
//   } catch (err) {
//     return next(err);
//   }
// });

// export default router;