const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { protect, allowRoles } = require('../middleware/auth');
const { bookSlot, cancelBooking, myBookings } = require('../controllers/bookingController');

router.use(protect, allowRoles('user'));
router.post('/:slotId', asyncHandler(bookSlot));
router.get('/mine/list', asyncHandler(myBookings));
router.patch('/:bookingId/cancel', asyncHandler(cancelBooking));

module.exports = router;
