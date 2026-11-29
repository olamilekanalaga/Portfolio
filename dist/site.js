(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#navigation");
  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      toggle?.getAttribute("aria-expanded") === "true"
    ) {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("open");
      toggle.focus();
    }
  });
  const form = document.querySelector("#enquiry-form");
  if (form) {
    const interest = document.querySelector("#enquiry-type");
    const requested = new URLSearchParams(location.search).get("interest");
    if ([...interest.options].some((o) => o.value === requested))
      interest.value = requested;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const message = document.querySelector("#enquiry-message").value.trim();
      if (!message) {
        document.querySelector("#enquiry-message").focus();
        return;
      }
      const subject = interest.options[interest.selectedIndex].text;
      const link =
        "mailto:Connect@olamilekanalaga.co.uk?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(message);
      document.querySelector("#email-status").textContent =
        "Your draft is ready. Open it in your email app and review it before sending.";
      const draft = document.querySelector("#email-draft");
      draft.href = link;
      draft.hidden = false;
    });
  }
  // Preserve destinations of links shared from the previous one-page website.
  if (location.pathname === "/") {
    const legacy = {
      campaigns: "/web3#campaigns",
      growth: "/web3#campaigns",
      "kol-work": "/web3#campaigns",
      work: "/web3#work",
      research: "/web3#work",
      analytics: "/web3#work",
      products: "/web3#work",
      current: "/web3#work",
      "aladdin-terminal": "/web3#work",
      "aladdin-alert-bot": "/web3#work",
      about: "/about",
      education: "/about",
      skills: "/about",
      contact: "/contact",
    };
    const target = legacy[location.hash.slice(1)];
    if (target) location.replace(target);
  }
})();
