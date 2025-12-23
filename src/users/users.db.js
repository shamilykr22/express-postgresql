/**
 * Database Layer - Direct database operations for users
 */

class UsersDb {
  constructor(pool) {
    this.pool = pool;
  }

  /**
   * Get all users from database
   */
  async findAll() {
    const query = `
      SELECT id, username, email, created_at 
      FROM users 
      ORDER BY created_at DESC
    `;
    const result = await this.pool.query(query);
    return result.rows;
  }

  /**
   * Create a new user
   */
  async create(userData) {
    const query = `
      INSERT INTO users (username, email, password) 
      VALUES ($1, $2, $3) 
      RETURNING id, username, email, created_at
    `;
    const { username, email, password } = userData;
    const result = await this.pool.query(query, [username, email, password]);
    return result.rows[0];
  }
}

module.exports = UsersDb;

