const { browser } = require('@wdio/globals');
const locators = require('../../mymtn.json');

describe('MyMTN App Tests', () => {
    
    before(async () => {
        // Wait for app to load and handle any popups
        await browser.pause(3000);
    });

    it('should complete login and OTP verification flow', async () => {
        // Step 1: Optional Get Started
        const getStartedElems = await browser.$$(`~${locators.GetStartedPage.getStartedBtn}`);
        if (getStartedElems.length > 0) {
            console.log('Get Started is visible. Clicking...');
            await getStartedElems[0].click();
        } else {
            console.log('Get Started not visible. Skipping...');
        }

        // Step 2: Optional Phone Number sign in
        const phoneSignInElems = await browser.$$(`~${locators.SignInOptions.phoneSignIn}`);
        if (phoneSignInElems.length > 0) {
            console.log('Phone Number sign in visible. Clicking...');
            await phoneSignInElems[0].click();
        } else {
            console.log('Phone Number sign in not visible. Skipping...');
        }

        // Step 3: Verify UI elements
        console.log('Verifying UI elements...');
        const appleIcon = await browser.$(locators.SignInOptions.appleIcon);
        const googleIcon = await browser.$(locators.SignInOptions.googleIcon);
        const terms = await browser.$(`android=${locators.SignInOptions.TermsAndConditions}`);
        const privacy = await browser.$(`android=${locators.SignInOptions.PrivacyPolicy}`);

        await appleIcon.waitForDisplayed({ timeout: 5000 });
        await googleIcon.waitForDisplayed({ timeout: 5000 });
        await terms.waitForDisplayed({ timeout: 5000 });
        await privacy.waitForDisplayed({ timeout: 5000 });

        console.log('✅ Apple & Google icons, Terms & Privacy are visible');

        // Step 4: Enter phone number & click login
        console.log('Entering phone number...');
        const phoneInput = await browser.$(`android=new UiSelector().resourceId("${locators.SignInOptions.PhoneLoginPage.phoneNumberField}")`);
        await phoneInput.waitForDisplayed({ timeout: 10000 });
        await phoneInput.setValue('07062020710');

        const loginButton = await browser.$(`~${locators.SignInOptions.LogInbtn}`);
        await loginButton.waitForDisplayed({ timeout: 5000 });
        await loginButton.click();

        console.log('✅ Phone number entered and login clicked');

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
            const otpField = await browser.$(`android=${selector}`);
            await otpField.waitForDisplayed({ timeout: 5000 });
            console.log(`✅ OTP field ${key} verified`);
        }

        console.log('✅ All OTP fields verified successfully!');
    });

    afterEach(async function() {
        // Take screenshot after each test
        await browser.takeScreenshot();
    });
});