// Adds a "Copy" button to code blocks in articles. Progressive enhancement:
// without JS or the Clipboard API, code blocks are unchanged.
(function () {
  if (!navigator.clipboard) return;

  document.querySelectorAll("article pre").forEach(function (pre) {
    var wrap = document.createElement("div");
    wrap.className = "code-block";
    pre.replaceWith(wrap);
    wrap.appendChild(pre);

    var button = document.createElement("button");
    button.type = "button";
    button.className = "copy-code";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code to clipboard");
    wrap.appendChild(button);

    var timer;
    button.addEventListener("click", function () {
      var code = pre.querySelector("code") || pre;
      navigator.clipboard.writeText(code.textContent).then(
        function () {
          button.textContent = "Copied";
        },
        function () {
          button.textContent = "Failed";
        }
      );
      clearTimeout(timer);
      timer = setTimeout(function () {
        button.textContent = "Copy";
      }, 1500);
    });
  });
})();
