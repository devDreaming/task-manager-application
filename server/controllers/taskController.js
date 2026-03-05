const db = require('../db/db');

const VALID_SORT_FIELDS = ['due_date', 'priority', 'created_at'];

async function getTasks(req, res, next) {
  try {
    const { status, priority, category_id, sort } = req.query;

    // Auto-archive: move 'done' tasks to 'archive' if completed_at is older than 7 days
    await db.query(
      `UPDATE tasks SET status = 'archive', updated_at = NOW()
       WHERE user_id = $1 AND status = 'done'
         AND completed_at IS NOT NULL
         AND completed_at < NOW() - INTERVAL '7 days'`,
      [req.user.id]
    );

    const params = [req.user.id];
    const conditions = ['t.user_id = $1'];
    let paramIndex = 2;

    if (status) {
      conditions.push(`t.status = $${paramIndex++}`);
      params.push(status);
    }
    if (priority) {
      conditions.push(`t.priority = $${paramIndex++}`);
      params.push(priority);
    }
    if (category_id) {
      conditions.push(`EXISTS (SELECT 1 FROM task_categories tc_filter WHERE tc_filter.task_id = t.id AND tc_filter.category_id = $${paramIndex++})`);
      params.push(category_id);
    }

    let orderBy = 't.position ASC, t.created_at DESC';
    if (sort && VALID_SORT_FIELDS.includes(sort)) {
      orderBy = `t.${sort} ASC NULLS LAST, t.created_at DESC`;
    }

    const result = await db.query(
      `SELECT t.*,
              COALESCE(
                json_agg(json_build_object('id', c.id, 'name', c.name, 'color', c.color))
                FILTER (WHERE c.id IS NOT NULL),
                '[]'
              ) AS categories
       FROM tasks t
       LEFT JOIN task_categories tc ON t.id = tc.task_id
       LEFT JOIN categories c ON tc.category_id = c.id
       WHERE ${conditions.join(' AND ')}
       GROUP BY t.id
       ORDER BY ${orderBy}`,
      params
    );

    res.json({ tasks: result.rows });
  } catch (err) {
    next(err);
  }
}

async function getTask(req, res, next) {
  try {
    const result = await db.query(
      `SELECT t.*,
              COALESCE(
                json_agg(json_build_object('id', c.id, 'name', c.name, 'color', c.color))
                FILTER (WHERE c.id IS NOT NULL),
                '[]'
              ) AS categories
       FROM tasks t
       LEFT JOIN task_categories tc ON t.id = tc.task_id
       LEFT JOIN categories c ON tc.category_id = c.id
       WHERE t.id = $1 AND t.user_id = $2
       GROUP BY t.id`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ task: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const { title, description, priority, status, category_ids, due_date, position } = req.body;

    // Verify all category_ids belong to the user
    if (category_ids && category_ids.length > 0) {
      const cats = await db.query(
        'SELECT id FROM categories WHERE id = ANY($1) AND user_id = $2',
        [category_ids, req.user.id]
      );
      if (cats.rows.length !== category_ids.length) {
        return res.status(400).json({ error: 'One or more categories not found' });
      }
    }

    const effectiveStatus = status || 'todo';
    const completedAt = effectiveStatus === 'done' ? 'NOW()' : null;

    const taskResult = await db.query(
      `INSERT INTO tasks (user_id, title, description, priority, status, due_date, position, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, ${completedAt ? 'NOW()' : 'NULL'})
       RETURNING *`,
      [req.user.id, title, description || null, priority || 'medium', effectiveStatus, due_date || null, position || 0]
    );

    const task = taskResult.rows[0];

    // Insert category associations
    if (category_ids && category_ids.length > 0) {
      const values = category_ids.map((cid, i) => `($1, $${i + 2})`).join(', ');
      await db.query(
        `INSERT INTO task_categories (task_id, category_id) VALUES ${values}`,
        [task.id, ...category_ids]
      );
    }

    // Re-fetch with categories
    const result = await db.query(
      `SELECT t.*,
              COALESCE(
                json_agg(json_build_object('id', c.id, 'name', c.name, 'color', c.color))
                FILTER (WHERE c.id IS NOT NULL),
                '[]'
              ) AS categories
       FROM tasks t
       LEFT JOIN task_categories tc ON t.id = tc.task_id
       LEFT JOIN categories c ON tc.category_id = c.id
       WHERE t.id = $1
       GROUP BY t.id`,
      [task.id]
    );

    res.status(201).json({ task: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const { title, description, priority, status, category_ids, due_date, position } = req.body;

    // Verify task belongs to user and get current status
    const existing = await db.query('SELECT id, status FROM tasks WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Verify category_ids if provided
    if (category_ids && category_ids.length > 0) {
      const cats = await db.query(
        'SELECT id FROM categories WHERE id = ANY($1) AND user_id = $2',
        [category_ids, req.user.id]
      );
      if (cats.rows.length !== category_ids.length) {
        return res.status(400).json({ error: 'One or more categories not found' });
      }
    }

    // Determine completed_at logic
    const oldStatus = existing.rows[0].status;
    let completedAtClause = 'completed_at'; // keep existing
    if (status && status === 'done' && oldStatus !== 'done') {
      completedAtClause = 'NOW()';
    } else if (status && status !== 'done' && status !== 'archive') {
      completedAtClause = 'NULL';
    }

    await db.query(
      `UPDATE tasks SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        priority = COALESCE($3, priority),
        status = COALESCE($4, status),
        due_date = $5,
        position = COALESCE($6, position),
        completed_at = ${completedAtClause},
        updated_at = NOW()
       WHERE id = $7 AND user_id = $8`,
      [title, description, priority, status, due_date || null, position, req.params.id, req.user.id]
    );

    // Update category associations if provided
    if (category_ids !== undefined) {
      await db.query('DELETE FROM task_categories WHERE task_id = $1', [req.params.id]);
      if (category_ids && category_ids.length > 0) {
        const values = category_ids.map((cid, i) => `($1, $${i + 2})`).join(', ');
        await db.query(
          `INSERT INTO task_categories (task_id, category_id) VALUES ${values}`,
          [req.params.id, ...category_ids]
        );
      }
    }

    // Re-fetch with categories
    const result = await db.query(
      `SELECT t.*,
              COALESCE(
                json_agg(json_build_object('id', c.id, 'name', c.name, 'color', c.color))
                FILTER (WHERE c.id IS NOT NULL),
                '[]'
              ) AS categories
       FROM tasks t
       LEFT JOIN task_categories tc ON t.id = tc.task_id
       LEFT JOIN categories c ON tc.category_id = c.id
       WHERE t.id = $1
       GROUP BY t.id`,
      [req.params.id]
    );

    res.json({ task: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const result = await db.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
}

async function reorderTasks(req, res, next) {
  try {
    const { tasks } = req.body;
    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');
      for (const { id, position } of tasks) {
        await client.query(
          'UPDATE tasks SET position = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3',
          [position, id, req.user.id]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    res.json({ message: 'Tasks reordered' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, reorderTasks };
