module.exports = function (config) {
    config.set({
        frameworks: ['jasmine'],
        customLaunchers: {
            ChromeHeadlessWebGL: {
                base: 'ChromeHeadless',
                flags: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
            }
        },
        browsers: ['ChromeHeadlessWebGL'],
        reporters: ['progress']
    });
};
