const { remote } = require('webdriverio');
const locators = require('./mymtn.json');

// FIXED BrowserStack capabilities - removed invalid properties
const capabilities = {
  // Appium capabilities
  platformName: "Android",
  "appium:automationName": "UiAutomator2",
  "appium:deviceName": "Google Pixel 7", 
  "appium:platformVersion": "13.0",
  "appium:app": process.env.BROWSERSTACK_APP_ID || "bs://21761db388095a7a0be1024a8100d4e7ee5813eb",
  "appium:autoGrantPermissions": true,
  "appium:noReset": false,
  "appium:newCommandTimeout": 600,
  

  // BrowserStack options - ONLY valid properties
  "bstack:options": {
    projectName: "MyMTN App Automation",
    buildName: "LoginAndOTP_Build_1",
    sessionName: "Login + OTP Test",
    debug: true,
    networkLogs: true,
    appiumVersion: "2.0.0",
    video: true,
    consoleLogs: "info"
    // REMOVED: tags (not allowed in bstack:options)
  }
};

// BrowserStack connection options
const wdOpts = {
  hostname: 'hub.browserstack.com',
  port: 443,
  logLevel: 'info',
  capabilities,
  user: process.env.BROWSERSTACK_USERNAME || "paultester_y8RIeD",
  key: process.env.BROWSERSTACK_ACCESS_KEY || "wowFAbmrqRsBx3ydzf3H"
};

async function loginAndVerifyOtp(phoneNumber) {
  const driver = await remote(wdOpts);

  try {
    // BrowserStack SDK: Set test name
    await driver.execute('browserstack_executor: {"action": "setSessionName", "arguments": {"name": "MyMTN Login + OTP Test"}}');
    
    console.log('🚀 Starting BrowserStack test session...');
    

    // Step 1: Optional Get Started
    const getStartedElems = await driver.$$(`~${locators.GetStartedPage.getStartedBtn}`);
    if (getStartedElems.length > 0) {
      console.log('Get Started is visible. Clicking...');
      await getStartedElems[0].click();
      await driver.execute('browserstack_executor: {"action": "setSessionStatus", "arguments": {"status":"passed","reason": "Get Started clicked"}}');
    } else {
      console.log('Get Started not visible. Skipping...');
    }

    // Step 2: Optional Phone Number sign in
    const phoneSignInElems = await driver.$$(`~${locators.SignInOptions.phoneSignIn}`);
    if (phoneSignInElems.length > 0) {
      console.log('Phone Number sign in visible. Clicking...');
      await phoneSignInElems[0].click();
      await driver.execute('browserstack_executor: {"action": "setSessionStatus", "arguments": {"status":"passed","reason": "Phone sign-in clicked"}}');
    } else {
      console.log('Phone Number sign in not visible. Skipping...');
    }

    // Step 3: Verify Apple & Google icons, Terms & Privacy
    console.log('Verifying UI elements...');
    //const appleIcon = await driver.$(`android=${locators.SignInOptions.appleIcon}`);
    //const googleIcon = await driver.$(`android=${locators.SignInOptions.googleIcon}`);
    const appleIcon = await driver.$(locators.SignInOptions.appleIcon);
    const googleIcon = await driver.$(locators.SignInOptions.googleIcon);
    const terms = await driver.$(`android=${locators.SignInOptions.TermsAndConditions}`);
    const privacy = await driver.$(`android=${locators.SignInOptions.PrivacyPolicy}`);

    await appleIcon.waitForDisplayed({ timeout: 5000 });
    await googleIcon.waitForDisplayed({ timeout: 5000 });
    await terms.waitForDisplayed({ timeout: 5000 });
    await privacy.waitForDisplayed({ timeout: 5000 });

    console.log('✅ Apple & Google icons, Terms & Privacy are visible');
    await driver.execute('browserstack_executor: {"action": "setSessionStatus", "arguments": {"status":"passed","reason": "UI elements verified"}}');

    // Step 4: Enter phone number & click login
    console.log('Entering phone number...');
    const phoneInput = await driver.$(`android=new UiSelector().resourceId("${locators.SignInOptions.PhoneLoginPage.phoneNumberField}")`);
    await phoneInput.waitForDisplayed({ timeout: 10000 });
    await phoneInput.setValue(phoneNumber);

    const loginButton = await driver.$(`~${locators.SignInOptions.LogInbtn}`);
    await loginButton.waitForDisplayed({ timeout: 5000 });
    await loginButton.click();

    console.log('✅ Phone number entered and login clicked');
    await driver.execute('browserstack_executor: {"action": "setSessionStatus", "arguments": {"status":"passed","reason": "Phone number entered"}}');

    // Step 5: Verify 6 OTP fields
    console.log('Verifying OTP fields...');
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
      console.log(`✅ OTP field ${key} verified`);
    }

    console.log('✅ All OTP fields verified successfully!');
    
    // BrowserStack SDK: Mark test as PASSED
    await driver.execute('browserstack_executor: {"action": "setSessionStatus", "arguments": {"status":"passed","reason": "Test completed successfully - All OTP fields verified"}}');
    
    console.log('🎉 Test completed successfully!');

  } catch (err) {
    console.error('❌ Test failed:', err.message);
    
    // BrowserStack SDK: Mark test as FAILED
    await driver.execute('browserstack_executor: {"action": "setSessionStatus", "arguments": {"status":"failed","reason": "Test failed: ' + err.message + '"}}');
    
    throw err;
    
  } finally {
    await driver.deleteSession();
    console.log('Session ended');
  }
}

// Run the test with error handling
loginAndVerifyOtp('07062020710')
  .then(() => {
    console.log('Test execution finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Test execution failed:', error);
    process.exit(1);
  });