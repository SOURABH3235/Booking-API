const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { protect, allowRoles } = require('../middleware/auth');
const { validate, slotSchema } = require('../validators/schemas');
const { createSlot, listAvailableSlots, listMySlots } = require('../controllers/slotController');

router.get('/available', asyncHandler(listAvailableSlots));
router.post('/', protect, allowRoles('provider'), validate(slotSchema), asyncHandler(createSlot));
router.get('/mine', protect, allowRoles('provider'), asyncHandler(listMySlots));

module.exports = router;
