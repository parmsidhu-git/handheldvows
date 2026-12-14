// Cookieless PostHog page analytics for the guide pages (the homepage loads it from app.js).
(function(){var k='phc_qzoYnoqCeJeKAx6iYG6SdpRG5Zc5yiU4ayErwFFM3UKR',s=document.createElement('script');
s.async=true;s.src='https://us-assets.i.posthog.com/static/array.js';
s.onload=function(){try{window.posthog.init(k,{api_host:'https://us.i.posthog.com',persistence:'memory',person_profiles:'identified_only',autocapture:false})}catch(e){}};
document.head.appendChild(s)})();
