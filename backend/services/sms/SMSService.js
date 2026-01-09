const AfricasTalking = require('africas-talking');

class SMSService {
  constructor() {
    const credentials = {
      apiKey: process.env.AT_API_KEY,
      username: process.env.AT_USERNAME
    };
    
    this.client = AfricasTalking(credentials);
    this.sms = this.client.SMS;
  }

  async sendMessage(to, message, options = {}) {
    try {
      const payload = {
        to: [to],
        message: message,
        from: options.from || process.env.AT_SENDER_ID || 'BOTFACT'
      };

      if (options.enqueue) {
        payload.enqueue = true;
      }

      const response = await this.sms.send(payload);
      
      return {
        success: true,
        messageId: response.SMSMessageData.Recipients[0].messageId,
        status: response.SMSMessageData.Recipients[0].status,
        cost: response.SMSMessageData.Recipients[0].cost,
        rawResponse: response
      };
    } catch (error) {
      console.error('SMS send error:', error);
      return {
        success: false,
        error: error.toString()
      };
    }
  }

  async sendBulk(messages) {
    try {
      const results = [];
      
      for (const msg of messages) {
        const result = await this.sendMessage(msg.to, msg.message, msg.options);
        results.push(result);
        
        // Respect rate limits
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      return results;
    } catch (error) {
      return {
        success: false,
        error: error.toString()
      };
    }
  }

  async handleIncomingWebhook(data) {
    try {
      const message = {
        platform: 'sms',
        from: data.from,
        to: data.to,
        message: data.text,
        messageId: data.id,
        linkId: data.linkId,
        rawData: data,
        timestamp: new Date()
      };

      return {
        success: true,
        message
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async checkBalance() {
    try {
      const application = this.client.APPLICATION;
      const data = await application.fetchApplicationData();
      
      return {
        success: true,
        balance: data.UserData.balance,
        currency: 'KES'
      };
    } catch (error) {
      return {
        success: false,
        error: error.toString()
      };
    }
  }
}

module.exports = new SMSService();
