/**
 * Click Payment Service for Uzbekistan
 * Integration with Click payment system for UZS transactions
 */

interface ClickPaymentRequest {
  amount: number; // Amount in tiyin (1 UZS = 100 tiyin)
  orderId: string;
  returnUrl: string;
  description: string;
}

interface ClickPaymentResponse {
  success: boolean;
  paymentUrl?: string;
  transactionId?: string;
  error?: string;
}

interface ClickVerifyRequest {
  transactionId: string;
  amount: number;
  orderId: string;
}

interface ClickVerifyResponse {
  success: boolean;
  status: 'completed' | 'pending' | 'failed';
  error?: string;
}

export class ClickPaymentService {
  private static readonly CLICK_BASE_URL = process.env.CLICK_BASE_URL || 'https://api.click.uz';
  private static readonly MERCHANT_ID = process.env.CLICK_MERCHANT_ID;
  private static readonly SECRET_KEY = process.env.CLICK_SECRET_KEY;
  private static readonly SERVICE_ID = process.env.CLICK_SERVICE_ID;

  /**
   * Create payment request for Click
   */
  static async createPayment(request: ClickPaymentRequest): Promise<ClickPaymentResponse> {
    try {
      if (!this.MERCHANT_ID || !this.SECRET_KEY || !this.SERVICE_ID) {
        throw new Error('Click payment credentials not configured');
      }

      // Convert UZS to tiyin (multiply by 100)
      const amountInTiyin = Math.round(request.amount * 100);

      // Generate signature for security
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = this.generateSignature({
        merchant_id: this.MERCHANT_ID,
        amount: amountInTiyin.toString(),
        order_id: request.orderId,
        timestamp: timestamp.toString()
      });

      const paymentData = {
        merchant_id: this.MERCHANT_ID,
        service_id: this.SERVICE_ID,
        amount: amountInTiyin,
        order_id: request.orderId,
        return_url: request.returnUrl,
        description: request.description,
        timestamp: timestamp.toString(),
        signature
      };

      const response = await fetch(`${this.CLICK_BASE_URL}/v2/merchant/invoice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(paymentData)
      });

      const data = await response.json();

      if (data.error_code === 0) {
        return {
          success: true,
          paymentUrl: data.invoice_url,
          transactionId: data.invoice_id
        };
      } else {
        return {
          success: false,
          error: data.error_note || 'Click payment creation failed'
        };
      }
    } catch (error) {
      console.error('Click payment creation error:', error);
      return {
        success: false,
        error: 'Failed to create Click payment'
      };
    }
  }

  /**
   * Verify payment status
   */
  static async verifyPayment(request: ClickVerifyRequest): Promise<ClickVerifyResponse> {
    try {
      const response = await fetch(`${this.CLICK_BASE_URL}/v2/merchant/invoice/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          merchant_id: this.MERCHANT_ID,
          invoice_id: request.transactionId
        })
      });

      const data = await response.json();

      if (data.error_code === 0) {
        let status: 'completed' | 'pending' | 'failed' = 'pending';
        
        switch (data.invoice_status) {
          case 2: // Paid
            status = 'completed';
            break;
          case 1: // Waiting for payment
            status = 'pending';
            break;
          case -1: // Cancelled
          case -2: // Failed
            status = 'failed';
            break;
        }

        return {
          success: true,
          status
        };
      } else {
        return {
          success: false,
          status: 'failed',
          error: data.error_note || 'Payment verification failed'
        };
      }
    } catch (error) {
      console.error('Click payment verification error:', error);
      return {
        success: false,
        status: 'failed',
        error: 'Failed to verify payment'
      };
    }
  }

  /**
   * Generate signature for security
   */
  private static generateSignature(params: Record<string, string>): string {
    // Sort parameters
    const sortedKeys = Object.keys(params).sort();
    const sortedParams = sortedKeys.map(key => `${key}=${params[key]}`).join('&');
    
    // Add secret key
    const signString = sortedParams + this.SECRET_KEY;
    
    // Generate MD5 hash (Click uses MD5)
    const crypto = require('crypto');
    return crypto.createHash('md5').update(signString).digest('hex');
  }

  /**
   * Handle Click webhook callback
   */
  static async handleWebhook(webhookData: any): Promise<{ success: boolean; orderId?: string; status?: string }> {
    try {
      // Verify webhook signature
      const { signature, ...params } = webhookData;
      const expectedSignature = this.generateSignature(params);
      
      if (signature !== expectedSignature) {
        throw new Error('Invalid webhook signature');
      }

      return {
        success: true,
        orderId: webhookData.order_id,
        status: webhookData.invoice_status === '2' ? 'completed' : 'failed'
      };
    } catch (error) {
      console.error('Click webhook handling error:', error);
      return { success: false };
    }
  }
}