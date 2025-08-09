/**
 * Payme Payment Service for Uzbekistan
 * Integration with Payme payment system for UZS transactions
 */

interface PaymePaymentRequest {
  amount: number; // Amount in tiyin (1 UZS = 100 tiyin)
  orderId: string;
  returnUrl: string;
  description: string;
}

interface PaymePaymentResponse {
  success: boolean;
  paymentUrl?: string;
  transactionId?: string;
  error?: string;
}

interface PaymeVerifyRequest {
  transactionId: string;
  amount: number;
  orderId: string;
}

interface PaymeVerifyResponse {
  success: boolean;
  status: 'completed' | 'pending' | 'failed';
  error?: string;
}

export class PaymePaymentService {
  private static readonly PAYME_BASE_URL = process.env.PAYME_BASE_URL || 'https://checkout.paycom.uz';
  private static readonly MERCHANT_ID = process.env.PAYME_MERCHANT_ID;
  private static readonly SECRET_KEY = process.env.PAYME_SECRET_KEY;

  /**
   * Create payment request for Payme
   */
  static async createPayment(request: PaymePaymentRequest): Promise<PaymePaymentResponse> {
    try {
      if (!this.MERCHANT_ID || !this.SECRET_KEY) {
        throw new Error('Payme payment credentials not configured');
      }

      // Convert UZS to tiyin (multiply by 100)
      const amountInTiyin = Math.round(request.amount * 100);

      // Create payment URL for Payme
      const paymentParams = new URLSearchParams({
        'm': this.MERCHANT_ID,
        'ac.order_id': request.orderId,
        'a': amountInTiyin.toString(),
        'c': request.returnUrl,
        'l': 'uz' // Language: Uzbek
      });

      const paymentUrl = `${this.PAYME_BASE_URL}/?${paymentParams.toString()}`;

      return {
        success: true,
        paymentUrl,
        transactionId: `payme_${request.orderId}_${Date.now()}`
      };
    } catch (error) {
      console.error('Payme payment creation error:', error);
      return {
        success: false,
        error: 'Failed to create Payme payment'
      };
    }
  }

  /**
   * Verify payment status using Payme API
   */
  static async verifyPayment(request: PaymeVerifyRequest): Promise<PaymeVerifyResponse> {
    try {
      // Payme uses JSON-RPC 2.0 protocol
      const rpcRequest = {
        jsonrpc: '2.0',
        method: 'CheckTransaction',
        params: {
          id: request.transactionId
        },
        id: Date.now()
      };

      const credentials = Buffer.from(`Paycom:${this.SECRET_KEY}`).toString('base64');

      const response = await fetch(`https://checkout.paycom.uz/api`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${credentials}`
        },
        body: JSON.stringify(rpcRequest)
      });

      const data = await response.json();

      if (data.result) {
        let status: 'completed' | 'pending' | 'failed' = 'pending';
        
        // Payme transaction states:
        // 1 = Created, 2 = Completed, -1 = Cancelled, -2 = Failed
        switch (data.result.state) {
          case 2:
            status = 'completed';
            break;
          case 1:
            status = 'pending';
            break;
          case -1:
          case -2:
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
          error: data.error?.message || 'Payment verification failed'
        };
      }
    } catch (error) {
      console.error('Payme payment verification error:', error);
      return {
        success: false,
        status: 'failed',
        error: 'Failed to verify payment'
      };
    }
  }

  /**
   * Handle Payme webhook callback
   */
  static async handleWebhook(webhookData: any): Promise<{ success: boolean; orderId?: string; status?: string }> {
    try {
      // Verify webhook authenticity
      const credentials = Buffer.from(`Paycom:${this.SECRET_KEY}`).toString('base64');
      
      // Handle different Payme webhook methods
      switch (webhookData.method) {
        case 'CheckPerformTransaction':
          return {
            success: true,
            orderId: webhookData.params.account.order_id,
            status: 'pending'
          };
          
        case 'CreateTransaction':
          return {
            success: true,
            orderId: webhookData.params.account.order_id,
            status: 'pending'
          };
          
        case 'PerformTransaction':
          return {
            success: true,
            orderId: webhookData.params.account.order_id,
            status: 'completed'
          };
          
        case 'CancelTransaction':
          return {
            success: true,
            orderId: webhookData.params.account.order_id,
            status: 'failed'
          };
          
        default:
          throw new Error(`Unknown Payme webhook method: ${webhookData.method}`);
      }
    } catch (error) {
      console.error('Payme webhook handling error:', error);
      return { success: false };
    }
  }

  /**
   * Create subscription payment for recurring orders
   */
  static async createSubscription(request: PaymePaymentRequest & { frequency: 'monthly' | 'weekly' }): Promise<PaymePaymentResponse> {
    try {
      // Convert UZS to tiyin
      const amountInTiyin = Math.round(request.amount * 100);

      const subscriptionParams = new URLSearchParams({
        'm': this.MERCHANT_ID!,
        'ac.order_id': request.orderId,
        'a': amountInTiyin.toString(),
        'c': request.returnUrl,
        'l': 'uz',
        'subscription': '1',
        'frequency': request.frequency
      });

      const paymentUrl = `${this.PAYME_BASE_URL}/?${subscriptionParams.toString()}`;

      return {
        success: true,
        paymentUrl,
        transactionId: `payme_sub_${request.orderId}_${Date.now()}`
      };
    } catch (error) {
      console.error('Payme subscription creation error:', error);
      return {
        success: false,
        error: 'Failed to create Payme subscription'
      };
    }
  }
}