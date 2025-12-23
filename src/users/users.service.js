/**
 * Service Layer - Business logic for users
 */

class UsersService {
  constructor(usersDb) {
    this.usersDb = usersDb;
  }

  /**
   * Get all users
   */
  async getAllUsers() {
    try {
      const users = await this.usersDb.findAll();
      return { success: true, data: users };
    } catch (error) {
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  /**
   * Create a new user
   */
  async createUser(userData) {
    try {
      const { username, email, password } = userData;
      
      if (!username || !email || !password) {
        return { 
          success: false, 
          error: 'Username, email, and password are required' 
        };
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return { success: false, error: 'Invalid email format' };
      }
      
      const newUser = await this.usersDb.create(userData);
      return { success: true, data: newUser };
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('Email already exists');
      }
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }
}

module.exports = UsersService;

