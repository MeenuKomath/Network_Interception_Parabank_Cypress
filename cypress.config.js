const { defineConfig } = require("cypress");

module.exports = defineConfig({
    e2e: {
        baseUrl: 'https://parabank.parasoft.com',
        expose: {
            loginPath: '/parabank/index.htm'
        },

        // Keep videos for BOTH passed and failed tests
        video: true,
        videoCompression: 32,
        videosFolder: 'cypress/videos',

        // HTML Reporter Configuration
        reporter: 'cypress-mochawesome-reporter',
        reporterOptions: {
            reportDir: 'cypress/reports/html',
            charts: true,
            reportPageTitle: 'ParaBank Network Interception Report',
            embeddedScreenshots: true,
            inlineAssets: true,
            saveJson: true,
            overwrite: false,
            html: true, 
            json: true
        },

        setupNodeEvents(on, config) {
            // 1. Register Mochawesome HTML Report Plugin
            require('cypress-mochawesome-reporter/plugin')(on);

      
        }
    }
});
