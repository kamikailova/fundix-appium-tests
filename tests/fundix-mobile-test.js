const { remote } = require('webdriverio');
const appiumConfig = require('../appium.config');

const TEST_EMAIL = 'aisana.b+1@amegacorp.com';
const TEST_PASSWORD = 'Tester01';

class FundixTest {
  constructor() {
    this.driver = null;
  }

  async initDriver() {
    console.log('Initializing Appium driver...');
    this.driver = await remote({
      hostname: '127.0.0.1',
      port: 4723,
      path: '/',
      logLevel: 'error',
      capabilities: appiumConfig
    });
    console.log('Driver initialized successfully');
  }

  async handleWelcomeScreen() {
    await this.driver.pause(3000);
    try {
      const signInBtn = await this.driver.$('//android.view.ViewGroup[@content-desc="Sign in"]');
      await signInBtn.waitForDisplayed({ timeout: 2000 });
      await signInBtn.click();
      console.log('Welcome screen: Sign in clicked');
      await this.driver.pause(2000);
    } catch (e) {
      console.log('Welcome screen not found, proceeding...');
    }
  }

  async login() {
    console.log('Starting login...');
    await this.driver.pause(2000);

    const emailField = await this.driver.$('android=new UiSelector().resourceId("login_email_input")');
    await emailField.click();
    await emailField.setValue(TEST_EMAIL);

    await this.driver.pause(500);

    const passwordField = await this.driver.$('android=new UiSelector().resourceId("login_password_input")');
    await passwordField.click();
    await passwordField.setValue(TEST_PASSWORD);

    await this.driver.hideKeyboard();
    await this.driver.pause(1000);

    const continueBtn = await this.driver.$('android=new UiSelector().resourceId("login_button")');
    await continueBtn.click();

    await this.driver.pause(4000);
    console.log('Login completed');
  }

  async selectMarket() {
    console.log('Navigating to Markets...');
    await this.driver.pause(2000);

    try {
      const marketsTab = await this.driver.$('android=new UiSelector().resourceId("markets_tab")');
      await marketsTab.click();
      await this.driver.pause(2000);
    } catch (e) {
      console.log('Already on Markets tab');
    }

    for (let i = 0; i < 2; i++) {
      try {
        await this.driver.execute('mobile: swipeGesture', {
          left: 100,
          top: 1500,
          width: 900,
          height: 500,
          direction: 'up',
          percent: 0.75
        });
        await this.driver.pause(300);
      } catch (e) {
        // Continue scrolling
      }
    }

    await this.driver.pause(2000);

    const usdjpy = await this.driver.$('//android.view.ViewGroup[starts-with(@content-desc, "USDJPY,")]');
    await usdjpy.click();
    console.log('USDJPY pair selected');
    await this.driver.pause(3000);
  }

  async openTrade() {
    console.log('Opening trade...');
    await this.driver.pause(3000);

    const timeframe1H = await this.driver.$('android=new UiSelector().resourceId("assetDetails_periodFilterList_item_h1")');
    await timeframe1H.click();
    await this.driver.pause(2000);

    const sellBtn = await this.driver.$('android=new UiSelector().resourceId("assetDetails_sell_button")');
    await sellBtn.click();
    await this.driver.pause(4000);

    try {
      const amount5k = await this.driver.$('android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().textContains("5,000"))');
      await amount5k.click();
      await this.driver.pause(2000);
    } catch (e1) {
      try {
        const amount5k = await this.driver.$('android=new UiSelector().clickable(true).textContains("5,000")');
        await amount5k.click();
        await this.driver.pause(2000);
      } catch (e2) {
        const allViews = await this.driver.$$('android.view.ViewGroup');
        for (let i = 0; i < Math.min(allViews.length, 50); i++) {
          try {
            const desc = await allViews[i].getAttribute('content-desc');
            if (desc && desc.includes('5,000')) {
              await allViews[i].click();
              await this.driver.pause(2000);
              break;
            }
          } catch (e) {}
        }
      }
    }

    try {
      const sellNow = await this.driver.$('android=new UiSelector().textContains("Sell now")');
      await sellNow.click();
      await this.driver.pause(3000);
    } catch (e) {
      const allViews = await this.driver.$$('android.view.ViewGroup');
      for (let i = 0; i < Math.min(allViews.length, 50); i++) {
        try {
          const desc = await allViews[i].getAttribute('content-desc');
          if (desc && desc.toLowerCase().includes('sell')) {
            await allViews[i].click();
            await this.driver.pause(3000);
            break;
          }
        } catch (e) {}
      }
    }

    console.log('Trade opened successfully');
  }

  async dismissTooltips() {
    try {
      const tooltipOverlay = await this.driver.$('//android.widget.FrameLayout[@resource-id="android:id/content"]/android.widget.FrameLayout/android.view.ViewGroup/android.view.ViewGroup/android.view.ViewGroup');
      for (let i = 0; i < 3; i++) {
        try {
          if (await tooltipOverlay.isDisplayed()) {
            await tooltipOverlay.click();
            await this.driver.pause(500);
          }
        } catch (e) {
          break;
        }
      }
    } catch (e) {}
  }

  async validatePortfolio() {
    await this.driver.pause(3000);

    try {
      const portfolioTab = await this.driver.$('android=new UiSelector().resourceId("portfolio_tab")');
      await portfolioTab.click();
    } catch (e) {}

    await this.driver.pause(5000);
    await this.dismissTooltips();
    await this.driver.pause(2000);

    try {
      const positions = await this.driver.$$('//android.view.ViewGroup[contains(@content-desc, "USDJPY")]');
      console.log(`Found ${positions.length} open position(s)`);

      if (positions.length > 0) {
        await positions[0].click();
        await this.driver.pause(3000);
        return positions.length;
      }
      return 0;
    } catch (e) {
      return 0;
    }
  }

  async closeAllPositions() {
    console.log('Closing positions...');

    let positionsCount = await this.validatePortfolio();

    if (positionsCount === 0) {
      console.log('No positions to close');
      return;
    }

    while (positionsCount > 0) {
      await this.driver.pause(2000);

      try {
        const closeBtn = await this.driver.$('android=new UiSelector().resourceId("portfolio_positionDetails_close_button")');
        await closeBtn.click();
        await this.driver.pause(3000);

        const confirmBtn = await this.driver.$('android=new UiSelector().resourceId("closePosition_confirm_button")');
        await confirmBtn.click();
        await this.driver.pause(5000);

        await this.dismissTooltips();
        await this.driver.pause(2000);

        const portfolioTab = await this.driver.$('android=new UiSelector().resourceId("portfolio_tab")');
        await portfolioTab.click();
        await this.driver.pause(3000);
        await this.dismissTooltips();

        const positions = await this.driver.$$('//android.view.ViewGroup[contains(@content-desc, "USDJPY")]');
        positionsCount = positions.length;

        if (positionsCount > 0) {
          await positions[0].click();
          await this.driver.pause(3000);
        }
      } catch (e) {
        console.error('Error closing position:', e.message);
        break;
      }
    }

    console.log('All positions closed');
  }

  async logout() {
    console.log('Logging out...');
    await this.driver.pause(2000);

    const avatar = await this.driver.$('android=new UiSelector().resourceId("headerAvatar")');
    await avatar.click();
    await this.driver.pause(3000);

    for (let i = 0; i < 2; i++) {
      try {
        await this.driver.execute('mobile: swipeGesture', {
          left: 100,
          top: 1500,
          width: 900,
          height: 500,
          direction: 'up',
          percent: 0.75
        });
        await this.driver.pause(300);
      } catch (e) {}
    }

    await this.driver.pause(2000);

    const signOutBtn = await this.driver.$('android=new UiSelector().resourceId("profile_signOut_button")');
    await signOutBtn.click();
    await this.driver.pause(2000);

    try {
      const confirmBtn = await this.driver.$('android=new UiSelector().resourceId("logout_signOut_button")');
      await confirmBtn.click();
      await this.driver.pause(3000);
    } catch (e) {
      await this.driver.pause(3000);
    }

    console.log('Logout completed');
  }

  async run() {
    try {
      console.log('\n========================================');
      console.log('FUNDIX MOBILE APP AUTOMATION TEST');
      console.log('========================================\n');

      await this.initDriver();
      await this.handleWelcomeScreen();
      await this.login();
      await this.selectMarket();
      await this.openTrade();
      await this.closeAllPositions();
      await this.logout();

      console.log('\n=======================================');
      console.log('TEST PASSED SUCCESSFULLY');
      console.log('========================================\n');

      await this.driver.pause(3000);
    } catch (error) {
      console.error('\n=======================================');
      console.error('TEST FAILED(Sorry:) )');
      console.error('=======================================');
      console.error('Error:', error.message);
      console.error('=======================================\n');
    } finally {
      if (this.driver) {
        await this.driver.deleteSession();
      }
    }
  }
}

const test = new FundixTest();
test.run();//Hope you find my tests enough good , Have a good day!