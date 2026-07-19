const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1242, height: 2436, deviceScaleFactor: 1 });

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <link href="https://cdn.jsdelivr.net/npm/@mdi/font@7.2.96/css/materialdesignicons.min.css" rel="stylesheet">
      <style>
        body {
          margin: 0;
          padding: 0;
          background-color: #050000;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          height: 100vh;
          font-family: system-ui, -apple-system, sans-serif;
        }
        .shield-container {
          position: relative;
          width: 350px;
          height: 350px;
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 60px;
        }
        .inner-circle {
          width: 250px;
          height: 250px;
          border-radius: 125px;
          background-color: #1E1E1E;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 2;
        }
        .shield-icon {
          font-size: 140px;
          color: #FF5252;
        }
        .title {
          display: flex;
          flex-direction: row;
        }
        .title-sahulat {
          color: #FFFFFF;
          font-size: 110px;
          font-weight: 700;
          letter-spacing: -1px;
        }
        .title-911 {
          color: #FF5252;
          font-size: 110px;
          font-weight: 700;
          letter-spacing: -1px;
        }
      </style>
    </head>
    <body>
      <div class="shield-container">
        <div class="inner-circle">
          <span class="mdi mdi-shield-outline shield-icon"></span>
        </div>
      </div>
      <div class="title">
        <span class="title-sahulat">Sahulat&nbsp;</span>
        <span class="title-911">911</span>
      </div>
    </body>
    </html>
  `;

  await page.setContent(html);
  
  // Wait for web font to load
  await page.evaluateHandle('document.fonts.ready');
  
  await page.screenshot({ path: 'assets/splash.png' });

  await browser.close();
  console.log('Splash screen generated successfully!');
})();
