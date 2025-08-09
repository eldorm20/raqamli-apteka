import { Router } from 'express';
import { ClickPaymentService } from '../services/clickPaymentService';
import { PaymePaymentService } from '../services/paymePaymentService';
import { YandexDeliveryService } from '../services/yandexDeliveryService';

const router = Router();

/**
 * Create Click payment
 */
router.post('/payments/click/create', async (req, res) => {
  try {
    const { amount, orderId, returnUrl, description } = req.body;
    
    if (!amount || !orderId) {
      return res.status(400).json({ error: 'Amount and order ID are required' });
    }

    const result = await ClickPaymentService.createPayment({
      amount: parseFloat(amount),
      orderId,
      returnUrl: returnUrl || `${req.protocol}://${req.get('host')}/orders`,
      description: description || `Pharmacy order #${orderId}`
    });

    res.json(result);
  } catch (error) {
    console.error('Click payment creation error:', error);
    res.status(500).json({ error: 'Failed to create Click payment' });
  }
});

/**
 * Verify Click payment
 */
router.post('/payments/click/verify', async (req, res) => {
  try {
    const { transactionId, amount, orderId } = req.body;
    
    const result = await ClickPaymentService.verifyPayment({
      transactionId,
      amount: parseFloat(amount),
      orderId
    });

    res.json(result);
  } catch (error) {
    console.error('Click payment verification error:', error);
    res.status(500).json({ error: 'Failed to verify Click payment' });
  }
});

/**
 * Click webhook handler
 */
router.post('/payments/click/webhook', async (req, res) => {
  try {
    const result = await ClickPaymentService.handleWebhook(req.body);
    
    if (result.success) {
      // Update order status in database here
      console.log(`Click payment ${result.status} for order ${result.orderId}`);
      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Invalid webhook data' });
    }
  } catch (error) {
    console.error('Click webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

/**
 * Create Payme payment
 */
router.post('/payments/payme/create', async (req, res) => {
  try {
    const { amount, orderId, returnUrl, description } = req.body;
    
    if (!amount || !orderId) {
      return res.status(400).json({ error: 'Amount and order ID are required' });
    }

    const result = await PaymePaymentService.createPayment({
      amount: parseFloat(amount),
      orderId,
      returnUrl: returnUrl || `${req.protocol}://${req.get('host')}/orders`,
      description: description || `Pharmacy order #${orderId}`
    });

    res.json(result);
  } catch (error) {
    console.error('Payme payment creation error:', error);
    res.status(500).json({ error: 'Failed to create Payme payment' });
  }
});

/**
 * Verify Payme payment
 */
router.post('/payments/payme/verify', async (req, res) => {
  try {
    const { transactionId, amount, orderId } = req.body;
    
    const result = await PaymePaymentService.verifyPayment({
      transactionId,
      amount: parseFloat(amount),
      orderId
    });

    res.json(result);
  } catch (error) {
    console.error('Payme payment verification error:', error);
    res.status(500).json({ error: 'Failed to verify Payme payment' });
  }
});

/**
 * Payme webhook handler
 */
router.post('/payments/payme/webhook', async (req, res) => {
  try {
    const result = await PaymePaymentService.handleWebhook(req.body);
    
    if (result.success) {
      // Update order status in database here
      console.log(`Payme payment ${result.status} for order ${result.orderId}`);
      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Invalid webhook data' });
    }
  } catch (error) {
    console.error('Payme webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

/**
 * Create Yandex delivery
 */
router.post('/delivery/yandex/create', async (req, res) => {
  try {
    const deliveryRequest = req.body;
    
    if (!deliveryRequest.orderId || !deliveryRequest.pickupAddress || !deliveryRequest.deliveryAddress) {
      return res.status(400).json({ error: 'Order ID, pickup address, and delivery address are required' });
    }

    const result = await YandexDeliveryService.createDelivery(deliveryRequest);
    res.json(result);
  } catch (error) {
    console.error('Yandex delivery creation error:', error);
    res.status(500).json({ error: 'Failed to create Yandex delivery' });
  }
});

/**
 * Get delivery estimate
 */
router.post('/delivery/yandex/estimate', async (req, res) => {
  try {
    const deliveryRequest = req.body;
    
    const result = await YandexDeliveryService.getDeliveryEstimate(deliveryRequest);
    res.json(result);
  } catch (error) {
    console.error('Yandex delivery estimate error:', error);
    res.status(500).json({ error: 'Failed to get delivery estimate' });
  }
});

/**
 * Track delivery
 */
router.get('/delivery/yandex/track/:deliveryId', async (req, res) => {
  try {
    const { deliveryId } = req.params;
    
    const result = await YandexDeliveryService.trackDelivery(deliveryId);
    res.json(result);
  } catch (error) {
    console.error('Yandex delivery tracking error:', error);
    res.status(500).json({ error: 'Failed to track delivery' });
  }
});

/**
 * Cancel delivery
 */
router.post('/delivery/yandex/cancel/:deliveryId', async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { reason } = req.body;
    
    const result = await YandexDeliveryService.cancelDelivery(deliveryId, reason);
    res.json(result);
  } catch (error) {
    console.error('Yandex delivery cancellation error:', error);
    res.status(500).json({ error: 'Failed to cancel delivery' });
  }
});

export default router;