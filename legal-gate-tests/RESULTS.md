# Legal gate test output
Generated: 2027-01-01T02:37:42.383Z
Note: EEA locale/timezone used; real geo-IP cannot be simulated. GPC mocked via navigator.globalPrivacyControl; Sec-GPC header also sent.

## Legal pages check
- privacy.html: no finding
- terms.html: no finding
- disclaimer.html: no finding
- disclosure.html: no finding
- contact.html: no finding
- about.html: no finding
- image-policy.html: no finding
- editorial-policy.html: no finding
- ads.txt: no finding

## Fail-closed logic
- valid: pass
- NaN length: pass
- zero width: pass
- negative joint: pass

## Calculator smoke
{
  "bricksToOrderSample": "623",
  "failClosedMessage": "Cannot estimate: brick length, width and height must be known and greater than zero; joint must be a known non-negative number.",
  "footingHoldPresent": true,
  "footingDefaultsAbsent": true
}

## Consent (local)
### local_US
- 1_first_load_before_interaction: tracking=0; bannerVisible=true; ls={}
- 2_after_reject: tracking=0; bannerVisible=false; ls={"ms_consent_v1":"rejected"}
- 3_after_withdraw: tracking=0; bannerVisible=true; ls={}
- 4_after_accept: tracking=4; bannerVisible=false; ls={"ms_consent_v1":"accepted"}
  requests: https://www.googletagmanager.com/gtag/js?id=G-K96BEV0F33 | https://static.cloudflareinsights.com/beacon.min.js | https://cloudflareinsights.com/cdn-cgi/rum | https://www.google-analytics.com/g/collect?v=2&tid=G-K96BEV0F33&gtm=45je6cg1v9285406527za208zd9285406527xf1&_p=1798771065757&gcs=G101&gcd=13m3n3m3m5l1&npa=1&dma_cps=-&dma=0&cid=2027636181.1798771066&frm=0&ngs=1&pscdl=denied&rcb=9&sr=1280x720&uaa=x86&uab=64&uafvl=HeadlessChrome%3B161.0.8219.4%7CChromium%3B161.0.8219.4%7CNot%253BA%253DBrand%3B24.0.0.0&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938465~115938469~119404696~120385422~121049589~124896446~125040403~125040411&sid=1798771065&sct=1&seg=0&dl=http%3A%2F%2F127.0.0.1%2Findex.html&dt=Brick%20Guide%3A%20History%2C%20Sizes%2C%20Bonds%20%26%20Care%20%7C%20Mortar%20Smash&en=page_view&_fv=1&_nsi=1&_ss=1&tfd=3112
- Accept/Reject geometry: {"accept":{"w":112,"h":49},"reject":{"w":112,"h":49}}
### local_EEA_like
- 1_first_load_before_interaction: tracking=0; bannerVisible=true; ls={}
- 2_after_reject: tracking=0; bannerVisible=false; ls={"ms_consent_v1":"rejected"}
- 3_after_withdraw: tracking=0; bannerVisible=true; ls={}
- 4_after_accept: tracking=4; bannerVisible=false; ls={"ms_consent_v1":"accepted"}
  requests: https://www.googletagmanager.com/gtag/js?id=G-K96BEV0F33 | https://static.cloudflareinsights.com/beacon.min.js | https://cloudflareinsights.com/cdn-cgi/rum | https://www.google-analytics.com/g/collect?v=2&tid=G-K96BEV0F33&gtm=45je6cg1v9285406527za208zd9285406527xf1&_p=1798771070573&gcs=G101&gcd=13m3n3m3m5l1&npa=1&dma_cps=-&dma=0&cid=2118746339.1798771071&frm=0&ngs=1&pscdl=denied&rcb=12&sr=1280x720&uaa=x86&uab=64&uafvl=HeadlessChrome%3B161.0.8219.4%7CChromium%3B161.0.8219.4%7CNot%253BA%253DBrand%3B24.0.0.0&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=de-de&_s=1&tag_exp=115938466~115938468~120385423~121049589~124896445~125040403~125040411&sid=1798771070&sct=1&seg=0&dl=http%3A%2F%2F127.0.0.1%2Findex.html&dt=Brick%20Guide%3A%20History%2C%20Sizes%2C%20Bonds%20%26%20Care%20%7C%20Mortar%20Smash&en=page_view&_fv=1&_nsi=1&_ss=1&tfd=3089
- Accept/Reject geometry: {"accept":{"w":112,"h":49},"reject":{"w":112,"h":49}}
### local_GPC
- 1_first_load_before_interaction: tracking=0; bannerVisible=false; ls={"ms_consent_v1":"rejected"}
- gpc_auto_reject_state: tracking=0; bannerVisible=false; ls={"ms_consent_v1":"rejected"}

## Consent live baseline (pre-deploy)
- 1_first_load_before_interaction: tracking=5
- No consent banner (live ungated baseline expected before deploy)

## axe-core
- /index.html: 1 violations
  - [serious] color-contrast: Elements must meet minimum color contrast ratio thresholds (9 nodes)
- /brick-calculator.html: 1 violations
  - [serious] color-contrast: Elements must meet minimum color contrast ratio thresholds (22 nodes)
- /privacy.html: 1 violations
  - [serious] color-contrast: Elements must meet minimum color contrast ratio thresholds (23 nodes)
