const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { register, login } = require('../controllers/authController');
const { validate, registerSchema, loginSchema } = require('../validators/schemas');

router.post('/register', validate(registerSchema), asyncHandler(register));



router.post('/login', validate(loginSchema), asyncHandler(login));

module.exports = router;
