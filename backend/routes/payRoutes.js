import express from 'express';
import { processPayment } from '../controllers/payController.js';

const router = express.Router();

router.post('/', processPayment);

export default router;

