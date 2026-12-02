// til-head — 첫 그림 전에 본문 폭(넓게/좁게)을 html 에 붙여 깜빡임을 막는다.
module.exports = function tilHeadPlugin() {
  return {
    name: 'til-head',
    injectHtmlTags() {
      return {
        headTags: [
          {
            tagName: 'script',
            innerHTML:
              "(function(){try{var w=localStorage.getItem('til-width');document.documentElement.setAttribute('data-width',w==='narrow'?'narrow':'wide');}catch(e){document.documentElement.setAttribute('data-width','wide');}})();",
          },
        ],
      };
    },
  };
};
