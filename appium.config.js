const path = require('path');

const config = {
  platformName: 'Android',
  'appium:platformVersion': '16.0',
  'appium:deviceName': 'emulator-5554',
  'appium:app': path.join(__dirname, 'app', 'fundix.apk'),
  'appium:appPackage': 'com.amega.fundix',
  'appium:appActivity': 'com.amega.fundix.MainActivity',
  'appium:automationName': 'UiAutomator2',
  'appium:noReset': false,
  'appium:fullReset': false,
  'appium:newCommandTimeout': 300,
  'appium:autoGrantPermissions': true
};

module.exports = config;
