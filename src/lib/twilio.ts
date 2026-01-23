import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

// Initialize Twilio client only if credentials are valid-ish
const isValidSid = accountSid && accountSid.startsWith('AC');
const client = (isValidSid && authToken) ? twilio(accountSid, authToken) : null;

let cachedServiceSid: string | null = process.env.TWILIO_VERIFY_SERVICE_SID || null;

async function getServiceSid() {
  if (!client) return null;
  if (cachedServiceSid) return cachedServiceSid;

  try {
    // 1. Try to find an existing service
    const services = await client.verify.v2.services.list({ limit: 1 });
    if (services.length > 0) {
      cachedServiceSid = services[0].sid;
      console.log('Using existing Twilio Verify Service:', cachedServiceSid);
      return cachedServiceSid;
    }

    // 2. Create a new service if none exists
    const newService = await client.verify.v2.services.create({
      friendlyName: 'Smol Demo App'
    });
    cachedServiceSid = newService.sid;
    console.log('Created new Twilio Verify Service:', cachedServiceSid);
    console.log('Please add this to your .env file: TWILIO_VERIFY_SERVICE_SID=' + cachedServiceSid);
    return cachedServiceSid;
  } catch (error) {
    console.error('Error getting/creating Verify Service:', error);
    return null;
  }
}

export const sendVerificationToken = async (to: string) => {
  if (!client) {
    console.warn('Twilio credentials missing. Verification not sent:', to);
    return false;
  }

  const serviceSid = await getServiceSid();
  if (!serviceSid) {
    console.error('Failed to obtain Verify Service SID');
    return false;
  }

  try {
    const verification = await client.verify.v2.services(serviceSid)
      .verifications
      .create({ to, channel: 'sms' });
    
    console.log('Verification sent:', verification.sid);
    return true;
  } catch (error) {
    console.error('Error sending verification:', error);
    return false;
  }
};

export const checkVerificationToken = async (to: string, code: string) => {
  if (!client) {
    console.warn('Twilio credentials missing. Cannot check verification.');
    return false;
  }

  const serviceSid = await getServiceSid();
  if (!serviceSid) return false;

  try {
    const verificationCheck = await client.verify.v2.services(serviceSid)
      .verificationChecks
      .create({ to, code });

    return verificationCheck.status === 'approved';
  } catch (error) {
    console.error('Error checking verification:', error);
    return false;
  }
};

export const sendSms = async (to: string, body: string) => {
  if (!client) {
    console.warn('Twilio credentials missing. SMS not sent:', { to, body });
    return;
  }
  
  const fromNumber = process.env.TWILIO_PHONE_NUMBER; 
  if (!fromNumber) {
     console.warn('TWILIO_PHONE_NUMBER missing. SMS not sent.');
     return;
  }

  // Prevent sending to self (causes Twilio error 21266)
  if (to.replace(/\D/g, '') === fromNumber.replace(/\D/g, '')) {
    console.warn('Skipping SMS: Cannot send to the same number as the sender (Twilio restriction).');
    return;
  }

  try {
    const message = await client.messages.create({
      body,
      from: fromNumber,
      to,
    });
    console.log('SMS sent:', message.sid);
    return message;
  } catch (error) {
    console.error('Error sending SMS:', error);
  }
};

