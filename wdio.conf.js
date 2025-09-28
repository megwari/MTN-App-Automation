const { config } = require('@wdio/globals');

exports.config = {
    user: process.env.BROWSERSTACK_USERNAME || "paultester_y8RIeD",
    key: process.env.BROWSERSTACK_ACCESS_KEY || "wowFAbmrqRsBx3ydzf3H",
    
    // BrowserStack service configuration
    services: [
    ['browserstack', {
        browserstackLocal: false,
        testObservability: true,
        testObservabilityOptions: {
            projectName: "MyMTN App Automation",
            buildName: "LoginAndOTP_Build_1",
            buildTag: "Automation",
            user: process.env.BROWSERSTACK_USERNAME || "paultester_y8RIeD",
            key: process.env.BROWSERSTACK_ACCESS_KEY || "wowFAbmrqRsBx3ydzf3H"
        },
    }]
],

    // Capabilities
    capabilities: [{
        platformName: "Android",
        'appium:options': {
            automationName: "UiAutomator2",
            deviceName: "Google Pixel 7",
            platformVersion: "13.0",
            app: process.env.BROWSERSTACK_APP_ID || "bs://21761db388095a7a0be1024a8100d4e7ee5813eb",
            autoGrantPermissions: true,
            autoAcceptAlerts: true,
            noReset: false,
            newCommandTimeout: 600
        },
        'bstack:options': {
            projectName: "MyMTN App Automation",
            buildName: "LoginAndOTP_Build_1",
            sessionName: "Login + OTP Test",
            debug: true,
            networkLogs: true,
            appiumVersion: "2.0.0",
            video: true,
            consoleLogs: "info",
            acceptInsecureCerts: "true"
        }
    }],

    // Test files
    specs: [
        './test/specs/sdkformat.js'
    ],

    // Framework
    framework: 'mocha',
    
    // Mocha options
    mochaOpts: {
        timeout: 60000,
        //require: ['@babel/register']
    },

    // Hooks
    before: async function() {
        // Global setup
        console.log('🚀 Starting BrowserStack SDK test session...');
    },

    afterTest: async function(test, context, { error, result, duration, passed, retries }) {
        // Automatic screenshot on failure
        if (error) {
            await browser.takeScreenshot();
        }
    }
};