const { remote } = require('webdriverio');
const locators = require('./mymtn.json'); // adjust path

const capabilities = {
  platformName: "Android",
  "appium:automationName": "UiAutomator2",
  "appium:deviceName": "068713718E103200",
  "appium:appPackage": "ng.mtn.nextgen",
  "appium:appActivity": "ng.mtn.nextgen.MainActivity",
  "appium:autoGrantPermissions": true,
  "appium:noReset": true,
  "appium:fullReset": false,
  "appium:newCommandTimeout": 600
};

const wdOpts = {
  hostname: 'localhost',
  port: 4723,
  logLevel: 'info',
  capabilities
};

async function loginAndVerifyOtp(phoneNumber) {
  const driver = await remote(wdOpts);

  try {
    // Step 1: Optional Get Started
    const getStartedElems = await driver.$$(`~${locators.GetStartedPage.getStartedBtn}`);
    if (getStartedElems.length > 0) {
      console.log('Get Started is visible. Clicking...');
      await getStartedElems[0].click();
    } else {
      console.log('Get Started not visible. Skipping...');
    }

    // Step 2: Optional Phone Number sign in
    const phoneSignInElems = await driver.$$(`~${locators.SignInOptions.phoneSignIn}`);
    if (phoneSignInElems.length > 0) {
      console.log('Phone Number sign in visible. Clicking...');
      await phoneSignInElems[0].click();
    } else {
      console.log('Phone Number sign in not visible. Skipping...');
    }

    // Step 3: Verify Apple & Google icons, Terms & Privacy
    const appleIcon = await driver.$(locators.SignInOptions.appleIcon);
    const googleIcon = await driver.$(locators.SignInOptions.googleIcon);
    const terms = await driver.$(`android=${locators.SignInOptions.TermsAndConditions}`);
    const privacy = await driver.$(`android=${locators.SignInOptions.PrivacyPolicy}`);

    await appleIcon.waitForDisplayed({ timeout: 5000 });
    await googleIcon.waitForDisplayed({ timeout: 5000 });
    await terms.waitForDisplayed({ timeout: 5000 });
    await privacy.waitForDisplayed({ timeout: 5000 });

    console.log('✅ Apple & Google icons, Terms & Privacy are visible');

    // Step 4: Enter phone number & click login
    const phoneInput = await driver.$(`android=new UiSelector().resourceId("${locators.SignInOptions.PhoneLoginPage.phoneNumberField}")`);
    await phoneInput.waitForDisplayed({ timeout: 10000 });
    await phoneInput.setValue(phoneNumber);

    const loginButton = await driver.$(`~${locators.SignInOptions.LogInbtn}`);
    await loginButton.waitForDisplayed({ timeout: 5000 });
    await loginButton.click();

    // Step 5: Verify 6 OTP fields
    const otpSelectors = locators.SignInOptions.PhoneLoginPage.OTPPage;
    const otpKeys = ['field1','field2','field3','field4','field5','field6'];

    for (let key of otpKeys) {
      const selector = otpSelectors[key];
      if (!selector || selector === 'undefined') {
        console.warn(`⚠️ OTP selector ${key} is undefined. Skipping...`);
        continue;
      }
      const otpField = await driver.$(`android=${selector}`);
      await otpField.waitForDisplayed({ timeout: 5000 });
    }

    console.log('✅ OTP fields verified successfully!');

  } catch (err) {
    console.error('❌ Test failed:', err.message);
  } finally {
    await driver.deleteSession();
  }
}

// Replace with the phone number you want to test
loginAndVerifyOtp('07062020710').catch(console.error);
