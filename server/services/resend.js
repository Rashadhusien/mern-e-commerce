const { Resend } = require('resend');

const template = require('../config/template');
const keys = require('../config/keys');

const { key, sender } = keys.resend;

class ResendService {
  init() {
    try {
      if (!key) {
        console.warn('Missing resend API key');
        return null;
      }
      return new Resend(key);
    } catch (error) {
      console.warn('Missing resend keys');
      return null;
    }
  }
}

const resend = new ResendService().init();

exports.sendEmail = async (email, type, host, data) => {
  try {
    if (!resend) {
      console.warn('Resend service not initialized');
      return { error: 'Email service not configured' };
    }

    const message = prepareTemplate(type, host, data);

    const config = {
      from: `MERN Store <${sender}>`,
      to: email,
      subject: message.subject,
      text: message.text
    };

    const response = await resend.emails.send(config);
    return response;
  } catch (error) {
    console.error('Resend email error:', error);
    return error;
  }
};

const prepareTemplate = (type, host, data) => {
  let message;

  switch (type) {
    case 'reset':
      message = template.resetEmail(host, data);
      break;

    case 'reset-confirmation':
      message = template.confirmResetPasswordEmail();
      break;

    case 'signup':
      message = template.signupEmail(data);
      break;

    case 'merchant-signup':
      message = template.merchantSignup(host, data);
      break;

    case 'merchant-welcome':
      message = template.merchantWelcome(data);
      break;

    case 'newsletter-subscription':
      message = template.newsletterSubscriptionEmail();
      break;

    case 'contact':
      message = template.contactEmail();
      break;

    case 'merchant-application':
      message = template.merchantApplicationEmail();
      break;

    case 'merchant-deactivate-account':
      message = template.merchantDeactivateAccount();
      break;

    case 'order-confirmation':
      message = template.orderConfirmationEmail(data);
      break;

    default:
      message = '';
  }

  return message;
};
