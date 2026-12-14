// Adds "Copy" and "Wrap" buttons to code blocks in articles. Widening long
// blocks on focus is pure CSS (see .code-block in critical.scss); this script
// only adds what CSS can't. Progressive enhancement: without JS, code blocks
// still widen when focused.
(function () {
  var blocks = [];

  function render(block) {
    block.pre.classList.toggle("is-wrapped", block.wrapped);
    block.wrapButton.setAttribute("aria-pressed", String(block.wrapped));
  }

  // Show "Wrap" only for blocks that overflow when collapsed. Measured while
  // unfocused, so the widened (focused) width doesn't skew the result.
  function measureAll() {
    blocks.forEach(function (block) {
      if (block.wrap.contains(document.activeElement)) return;
      block.pre.classList.remove("is-wrapped");
      var overflows = block.pre.scrollWidth > block.pre.clientWidth + 1;
      block.wrapButton.hidden = !overflows && !block.wrapped;
      render(block);
    });
  }

  document.querySelectorAll("article pre").forEach(function (pre) {
    var wrap = document.createElement("div");
    wrap.className = "code-block";
    pre.replaceWith(wrap);
    wrap.appendChild(pre);

    var tools = document.createElement("div");
    tools.className = "code-tools";
    wrap.appendChild(tools);

    var block = { wrap: wrap, pre: pre, wrapped: false };

    var wrapButton = document.createElement("button");
    wrapButton.type = "button";
    wrapButton.className = "code-button";
    wrapButton.textContent = "Wrap";
    wrapButton.hidden = true;
    wrapButton.setAttribute("aria-label", "Toggle line wrapping");
    wrapButton.addEventListener("click", function () {
      block.wrapped = !block.wrapped;
      render(block);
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

  measureAll();
  var raf;
  window.addEventListener("resize", function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(measureAll);
  });
})();
