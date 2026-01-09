const twilio = require('twilio');

class WhatsAppService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.whatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER;
  }

  async sendMessage(to, message, options = {}) {
    try {
      const payload = {
        from: `whatsapp:${this.whatsappNumber}`,
        to: `whatsapp:${to}`,
        body: message
      };

      if (options.mediaUrl) {
        payload.mediaUrl = [options.mediaUrl];
      }

      if (options.buttons && options.buttons.length > 0) {
        // For template messages with buttons
        payload.contentSid = options.templateSid;
        payload.contentVariables = JSON.stringify({
          ...options.variables,
          buttons: options.buttons
        });
      }

      const response = await this.client.messages.create(payload);
      
      return {
        success: true,
        messageId: response.sid,
        status: response.status,
        timestamp: response.dateCreated
      };
    } catch (error) {
      console.error('WhatsApp send error:', error);
      return {
        success: false,
        error: error.message,
        code: error.code
      };
    }
  }

  async sendTemplate(to, templateName, language = 'en_US', components = []) {
    try {
      const response = await this.client.messages.create({
        from: `whatsapp:${this.whatsappNumber}`,
        to: `whatsapp:${to}`,
        contentSid: templateName,
        contentType: 'template',
        contentVariables: JSON.stringify(components)
      });
      
      return {
        success: true,
        messageId: response.sid
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async handleIncomingWebhook(data) {
    try {
      const message = {
        platform: 'whatsapp',
        from: data.From.replace('whatsapp:', ''),
        to: data.To.replace('whatsapp:', ''),
        message: data.Body,
        mediaUrl: data.MediaUrl0 || null,
        messageType: data.MessageType,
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

  async getMessageStatus(messageId) {
    try {
      const message = await this.client.messages(messageId).fetch();
      return {
        status: message.status,
        errorCode: message.errorCode,
        errorMessage: message.errorMessage
      };
    } catch (error) {
      return {
        error: error.message
      };
    }
  }
}

module.exports = new WhatsAppService();
