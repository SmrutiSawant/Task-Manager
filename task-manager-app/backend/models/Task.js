const pool = require('../config/database');

class Task {
  /**
   * Get all tasks with optional filtering
   * @param {Object} filters - Filter options (status, user_id)
   * @returns {Promise<Array>} Array of tasks
   */
  static async getAll(filters = {}) {
    let query = 'SELECT * FROM tasks WHERE 1=1';
    const values = [];
    let paramCount = 1;

    if (filters.status) {
      query += ` AND status = $${paramCount}`;
      values.push(filters.status);
      paramCount++;
    }

    if (filters.user_id) {
      query += ` AND user_id = $${paramCount}`;
      values.push(filters.user_id);
      paramCount++;
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, values);
    return result.rows;
  }

  /**
   * Get a single task by ID
   * @param {number} id - Task ID
   * @param {number} user_id - Optional user ID for authorization
   * @returns {Promise<Object|null>} Task object or null
   */
  static async getById(id, user_id = null) {
    let query = 'SELECT * FROM tasks WHERE id = $1';
    const values = [id];

    if (user_id) {
      query += ' AND user_id = $2';
      values.push(user_id);
    }

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  /**
   * Create a new task
   * @param {Object} taskData - Task data (title, description, status, user_id)
   * @returns {Promise<Object>} Created task object
   */
  static async create(taskData) {
    const { title, description, status = 'pending', user_id } = taskData;

    const query = `
      INSERT INTO tasks (title, description, status, user_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [title, description, status, user_id || null];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Update an existing task
   * @param {number} id - Task ID
   * @param {Object} taskData - Updated task data
   * @param {number} user_id - Optional user ID for authorization
   * @returns {Promise<Object|null>} Updated task or null
   */
  static async update(id, taskData, user_id = null) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    // Build dynamic update query
    if (taskData.title !== undefined) {
      fields.push(`title = $${paramCount}`);
      values.push(taskData.title);
      paramCount++;
    }

    if (taskData.description !== undefined) {
      fields.push(`description = $${paramCount}`);
      values.push(taskData.description);
      paramCount++;
    }

    if (taskData.status !== undefined) {
      fields.push(`status = $${paramCount}`);
      values.push(taskData.status);
      paramCount++;
    }

    if (taskData.due_date !== undefined) {
  fields.push(`due_date = $${paramCount}`);
  values.push(taskData.due_date);
}

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    let query = `UPDATE tasks SET ${fields.join(', ')} WHERE id = $${paramCount}`;
    values.push(id);
    paramCount++;

    if (user_id) {
      query += ` AND user_id = $${paramCount}`;
      values.push(user_id);
    }

    query += ' RETURNING *';

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  /**
   * Delete a task
   * @param {number} id - Task ID
   * @param {number} user_id - Optional user ID for authorization
   * @returns {Promise<boolean>} True if deleted, false otherwise
   */
  static async delete(id, user_id = null) {
    let query = 'DELETE FROM tasks WHERE id = $1';
    const values = [id];

    if (user_id) {
      query += ' AND user_id = $2';
      values.push(user_id);
    }

    query += ' RETURNING id';

    const result = await pool.query(query, values);
    return result.rowCount > 0;
  }

  /**
   * Get task statistics
   * @param {number} user_id - Optional user ID for user-specific stats
   * @returns {Promise<Object>} Statistics object
   */
  static async getStats(user_id = null) {
    let query = `
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'pending') as pending,
        COUNT(*) FILTER (WHERE status = 'in-progress') as in_progress,
        COUNT(*) FILTER (WHERE status = 'completed') as completed
      FROM tasks
    `;

    const values = [];
    if (user_id) {
      query += ' WHERE user_id = $1';
      values.push(user_id);
    }

    const result = await pool.query(query, values);
    return result.rows[0];
  }
}



module.exports = Task;
