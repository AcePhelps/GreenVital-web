(function () {
  const appScheme = "com.petshift.app://";
  const path = window.location.pathname;
  const query = window.location.search || "";
  const hash = window.location.hash || "";
  const openButton = document.querySelector("[data-open-app]");
  const titleTarget = document.querySelector("[data-bridge-title]");
  const copyTarget = document.querySelector("[data-bridge-copy]");
  function inviteDeepLink(fragment) {
    // Keep the private token in the fragment. Match PetShift's public link parser.
    if ((path !== "/invite/" && path !== "/invite") || query ||
        window.location.href.split("#", 1)[0].includes("?")) return null;
    const match = /^#\/(stay|co-owner)\/([A-Za-z0-9_-]{43})$/.exec(fragment);
    if (!match) return null;
    const destination = match[1] === "stay" ? "invite" : "co-owner";
    return appScheme + destination + "/" + match[2];
  }

  if (path === "/invite" || path.startsWith("/invite/")) {
    // Moving focus should never replace the invitation fragment.
    const main = document.getElementById("main");
    document.querySelector('.gv-skip[href="#main"]')?.addEventListener("click", (event) => {
      if (!main) return;
      event.preventDefault();
      main.tabIndex = -1;
      main.focus();
    });
    const heading = titleTarget?.textContent;
    const instructions = copyTarget?.textContent;
    const slot = document.createComment("Open in PetShift");
    openButton?.before(slot);
    let timer;
    function showInvitation() {
      const fragment = window.location.hash;
      window.clearTimeout(timer);
      const target = inviteDeepLink(fragment);
      if (!target) {
        if (titleTarget) titleTarget.textContent = "This invitation link is incomplete";
        if (copyTarget) copyTarget.textContent = "Open the full link you received or ask the sender for a new one.";
        openButton?.remove();
        return;
      }
      if (titleTarget) titleTarget.textContent = heading;
      if (copyTarget) copyTarget.textContent = instructions;
      if (openButton) {
        openButton.setAttribute("href", target);
        slot.after(openButton);
      }
      timer = window.setTimeout(() => {
        if (window.location.hash === fragment) window.location.href = target;
      }, 650);
    }
    window.addEventListener("hashchange", showInvitation);
    showInvitation();
    return;
  }

  // Account links open only on a deliberate tap.
  let deepLink = null;
  if (path.startsWith("/auth/confirm/")) {
    deepLink = appScheme + "auth/confirm" + query + hash;
  } else if (path.startsWith("/auth/reset/")) {
    deepLink = appScheme + "auth/reset-password" + query + hash;
  }

  if (!deepLink) {
    if (titleTarget) {
      titleTarget.textContent = "This PetShift link is unavailable";
    }

    if (copyTarget) {
      copyTarget.textContent =
        "Please return to GreenVital or open PetShift from your device.";
    }

    if (openButton) {
      openButton.remove();
    }

    return;
  }

  if (openButton && deepLink) {
    openButton.setAttribute("href", deepLink);
  }
})();
