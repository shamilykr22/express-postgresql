/**
 * Controller Layer - Handle HTTP requests and responses
 */

class UsersController {
  constructor(usersService) {
    this.usersService = usersService;
  }

  /**
   * GET /api/users - Get all users
   */
  async getAllUsers(req, res) {
    try {
      console.log('📋 Fetching all users...');
      const result = await this.usersService.getAllUsers();
      res.json(result.data);
    } catch (error) {
      res.status(500).json({ 
        error: 'Internal server error', 
        message: error.message 
      });
    }
  }

  /**
   * POST /api/users - Create a new user
   */
  async createUser(req, res) {
    try {
      const userData = req.body;
      const result = await this.usersService.createUser(userData);

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      res.status(201).json(result.data);
    } catch (error) {
      res.status(500).json({ 
        error: 'Internal server error', 
        message: error.message 
      });
    }
  }
}

module.exports = UsersController;

