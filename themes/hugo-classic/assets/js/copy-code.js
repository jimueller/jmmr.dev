// Adds "Copy" and "Wrap" buttons to code blocks in articles. Widening long
// blocks is pure CSS (see .code-block in critical.scss); this script only adds
// what CSS can't. Progressive enhancement: without JS, code blocks still widen.
(function () {
  var blocks = [];

  function update(block) {
    var pre = block.pre;
    pre.classList.remove("is-wrapped");
    var overflows = pre.scrollWidth > pre.clientWidth + 1;
    block.wrapButton.hidden = !overflows && !block.wrapped;
    pre.classList.toggle("is-wrapped", block.wrapped);
    block.wrapButton.setAttribute("aria-pressed", String(block.wrapped));
  }

  function updateAll() {
    blocks.forEach(update);
  }

  document.querySelectorAll("article pre").forEach(function (pre) {
    var wrap = document.createElement("div");
    wrap.className = "code-block";
    pre.replaceWith(wrap);
    wrap.appendChild(pre);

    var tools = document.createElement("div");
    tools.className = "code-tools";
    wrap.appendChild(tools);

    var block = { pre: pre, wrapped: false };

    var wrapButton = document.createElement("button");
    wrapButton.type = "button";
    wrapButton.className = "code-button";
    wrapButton.textContent = "Wrap";
    wrapButton.hidden = true;
    wrapButton.setAttribute("aria-label", "Toggle line wrapping");
    wrapButton.addEventListener("click", function () {
      block.wrapped = !block.wrapped;
      update(block);
    });
    tools.appendChild(wrapButton);
    block.wrapButton = wrapButton;
    blocks.push(block);

    if (navigator.clipboard) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "code-button copy-code";
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy code to clipboard");
      tools.appendChild(button);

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
    }
  });

  updateAll();
  var raf;
  window.addEventListener("resize", function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(updateAll);
  });
})();
