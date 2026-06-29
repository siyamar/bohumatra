const router = require('express').Router();
const ctrl = require('../controllers/stockController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getStocks);
router.post('/adjust', ctrl.adjustStock);

module.exports = router;
