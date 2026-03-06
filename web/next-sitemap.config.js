/** @type {import('next-sitemap').IConfig} */

const baseURL = "https://ccproxy.himanshuat.com";

module.exports = {
    siteUrl: baseURL,
    generateRobotsTxt: true,
    outDir: "./public",
    generateIndexSitemap: false,
};