(function () {
  var script = document.currentScript;
  if (!script) return;

  var scriptUrl = new URL(script.src);
  var targetId = script.dataset.target || "sik-orientation-calendar";
  var target = document.getElementById(targetId);

  if (!target) {
    console.error("SIK calendar embed: target #" + targetId + " was not found.");
    return;
  }

  var frame = document.createElement("iframe");
  frame.src = scriptUrl.origin + "/?embed=1";
  frame.title = "SIK Orientation Week 2026 schedule";
  frame.loading = "lazy";
  frame.referrerPolicy = "strict-origin";
  frame.allow = "clipboard-write";
  frame.style.width = "100%";
  frame.style.height = script.dataset.height || "1200px";
  frame.style.border = "0";
  frame.style.display = "block";
  frame.style.background = "transparent";
  frame.setAttribute("scrolling", "no");
  target.appendChild(frame);

  window.addEventListener("message", function (event) {
    if (
      event.origin !== scriptUrl.origin ||
      event.source !== frame.contentWindow ||
      !event.data ||
      event.data.type !== "sik-orientation-calendar:resize" ||
      event.data.version !== 1
    ) return;

    var height = Math.ceil(Number(event.data.height));
    if (Number.isFinite(height)) {
      frame.style.height = Math.min(10000, Math.max(400, height + 2)) + "px";
    }
  });
})();
