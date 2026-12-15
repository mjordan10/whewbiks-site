// IndexNow: tells Bing, Yandex, Seznam, Naver and Yep the moment a page changes, so they recrawl it within hours
// instead of days (ChatGPT search leans on Bing's index). Docs: https://www.indexnow.org/documentation
// The key is public by design: build-site.js publishes it at /<KEY>.txt, which proves we own whewbiks.com.
// The ping itself runs in GitHub Actions after each GitHub Pages deploy (.github/workflows/indexnow.yml),
// because this repo is the live site and the build machine can't reach the IndexNow endpoint.
const KEY = '4bce08ff40cddaa430f8a9ae52e3e4e1';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
module.exports = { KEY, ENDPOINT };
