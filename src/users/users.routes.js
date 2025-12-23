/**
 * Router Layer - Define routes and wire up controllers
 */

const express = require('express');
const UsersDb = require('./users.db');
const UsersService = require('./users.service');
const UsersController = require('./users.controller');

function createUsersRouter(pool) {
  const router = express.Router();

  // Initialize layers
  const usersDb = new UsersDb(pool);
  const usersService = new UsersService(usersDb);
  const usersController = new UsersController(usersService);

  // Define routes
  router.get('/', usersController.getAllUsers.bind(usersController));
  router.post('/', usersController.createUser.bind(usersController));

  return router;
}

module.exports = createUsersRouter;

