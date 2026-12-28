(function () {
  const appScheme = "com.petshift.app://";
  const path = window.location.pathname;
  const query = window.location.search || "";
  const hash = window.location.hash || "";
  const openButton = document.querySelector("[data-open-app]");
  const titleTarget = document.querySelector("[data-bridge-title]");
  const copyTarget = document.querySelector("[data-bridge-copy]");
  const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

  function inviteDeepLinkFromSegments(segments) {
    let inviteType;
    let token;

    if (segments.length === 3 && segments[0] === "invite") {
      [, inviteType, token] = segments;
    } else if (segments.length === 2) {
      [inviteType, token] = segments;
    } else {
      return null;
    }

    if (!tokenPattern.test(token)) {
      return null;
    }

    if (inviteType === "stay") {
      return appScheme + "invite/" + token;
    }

    if (inviteType === "co-owner") {
      return appScheme + "co-owner/" + token;
    }

    return null;
  }

  function inviteDeepLink(hash) {
    const pathSegments = path.split("/").filter(Boolean);
    const hashSegments = hash.replace(/^#\/?/, "").split("/").filter(Boolean);

    return (
      inviteDeepLinkFromSegments(pathSegments) ||
      inviteDeepLinkFromSegments(hashSegments)
    );
  }

  if (path.startsWith("/invite/")) {
    // A second invitation in the same tab may change only the fragment.
    const heading = titleTarget?.textContent;
    const instructions = copyTarget?.textContent;
    const slot = document.createComment("Open in PetShift");
    openButton?.before(slot);
    let initialized = false;
    let timer;
    function showInvitation() {
      const fragment = window.location.hash;
      if (fragment === "#main" && initialized) return;
      initialized = true;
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
