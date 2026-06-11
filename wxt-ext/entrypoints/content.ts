export default defineContentScript({
  matches: ["*://localhost/*", "*://127.0.0.1/*"],
  main() {
    const logPrefix = "[wxt-ext][content]";
    const debug = (...args: unknown[]): void => {
      // eslint-disable-next-line no-console
      console.log(logPrefix, ...args);
    };

    const snippets = [
      {
        label: "Subjective Example",
        text: "Patient reports mild headache since yesterday, worse in the afternoon.",
      },
      {
        label: "Objective Example",
        text: "Alert and oriented x3. Vitals stable. No focal neurologic deficits noted.",
      },
      {
        label: "Assessment Example",
        text: "Likely tension-type headache.",
      },
      {
        label: "Planning Example",
        text: "Encourage hydration, rest, and trial of acetaminophen as needed. Follow up if symptoms persist.",
      },
      {
        label: "Generic Example",
        text: "Example text inserted by WXT extension.",
      },
    ] as const;

    let activeField: HTMLInputElement | HTMLTextAreaElement | null = null;
    let tooltipButton: HTMLButtonElement | null = null;
    let hideTooltipTimer: ReturnType<typeof setTimeout> | null = null;

    debug("content script initialized", {
      href: window.location.href,
      readyState: document.readyState,
    });

    function isSupportedField(
      element: EventTarget | null,
    ): element is HTMLInputElement | HTMLTextAreaElement {
      if (element instanceof HTMLTextAreaElement) {
        return true;
      }

      if (!(element instanceof HTMLInputElement)) {
        return false;
      }

      const allowedInputTypes = new Set(["", "text", "search", "email", "url", "tel"]);

      return allowedInputTypes.has((element.type || "").toLowerCase());
    }

    function applyValue(element: HTMLInputElement | HTMLTextAreaElement, value: string): void {
      debug("applying value", {
        tagName: element.tagName,
        id: element.id,
        name: element.name,
        length: value.length,
      });

      element.value = value;
      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.dispatchEvent(new Event("change", { bubbles: true }));
      element.focus();
    }

    function clearHideTooltipTimer(): void {
      if (hideTooltipTimer) {
        clearTimeout(hideTooltipTimer);
        hideTooltipTimer = null;
      }
    }

    function hideTooltip(): void {
      clearHideTooltipTimer();

      if (!tooltipButton) {
        return;
      }

      tooltipButton.style.display = "none";
      debug("tooltip hidden");
    }

    function ensureTooltipButton(): HTMLButtonElement {
      if (tooltipButton) {
        return tooltipButton;
      }

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Insert with WXT";
      button.setAttribute("aria-label", "Open extension text snippets");
      button.style.position = "fixed";
      button.style.zIndex = "2147483646";
      button.style.display = "none";
      button.style.padding = "6px 10px";
      button.style.borderRadius = "999px";
      button.style.border = "1px solid #0c4a6e";
      button.style.background = "#0284c7";
      button.style.color = "#ffffff";
      button.style.fontSize = "12px";
      button.style.fontWeight = "600";
      button.style.fontFamily = "Segoe UI, Arial, sans-serif";
      button.style.cursor = "pointer";
      button.style.boxShadow = "0 8px 20px rgba(2, 132, 199, 0.35)";

      button.addEventListener("mousedown", (event) => {
        // Keep focus on the input field while clicking the tooltip.
        event.preventDefault();
      });

      button.addEventListener("mouseenter", () => {
        clearHideTooltipTimer();
      });

      button.addEventListener("mouseleave", () => {
        hideTooltipTimer = setTimeout(() => {
          hideTooltip();
        }, 160);
      });

      tooltipButton = button;
      document.body.append(button);

      debug("tooltip created");

      return button;
    }

    function positionTooltipForField(field: HTMLInputElement | HTMLTextAreaElement): void {
      const button = ensureTooltipButton();
      const rect = field.getBoundingClientRect();
      const top = Math.max(8, rect.top - 34);
      const left = Math.min(window.innerWidth - 140, Math.max(8, rect.right - 130));

      button.style.top = `${top}px`;
      button.style.left = `${left}px`;
    }

    function showSnippetModal(target: HTMLInputElement | HTMLTextAreaElement): void {
      debug("showing snippet modal", {
        id: target.id,
        name: target.name,
      });

      const overlay = document.createElement("div");
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-label", "Select text snippet");
      overlay.style.position = "fixed";
      overlay.style.inset = "0";
      overlay.style.zIndex = "2147483647";
      overlay.style.display = "grid";
      overlay.style.placeItems = "center";
      overlay.style.background = "rgba(2, 6, 23, 0.4)";

      const modal = document.createElement("div");
      modal.style.width = "min(94vw, 520px)";
      modal.style.maxHeight = "80vh";
      modal.style.overflow = "auto";
      modal.style.borderRadius = "14px";
      modal.style.background = "#ffffff";
      modal.style.border = "1px solid #dbeafe";
      modal.style.padding = "16px";
      modal.style.boxShadow = "0 20px 48px rgba(2, 6, 23, 0.35)";
      modal.style.fontFamily = "Segoe UI, Arial, sans-serif";

      const title = document.createElement("h2");
      title.textContent = "Pick text to insert";
      title.style.margin = "0 0 6px";
      title.style.fontSize = "18px";
      title.style.fontWeight = "700";
      title.style.color = "#0f172a";

      const subtitle = document.createElement("p");
      subtitle.textContent = "Choose one snippet, then it will be pasted into the focused field.";
      subtitle.style.margin = "0 0 12px";
      subtitle.style.fontSize = "13px";
      subtitle.style.color = "#334155";

      const list = document.createElement("div");
      list.style.display = "grid";
      list.style.gap = "8px";

      function closeModal(): void {
        document.removeEventListener("keydown", handleEsc);
        overlay.remove();
        debug("snippet modal closed");
      }

      function handleEsc(event: KeyboardEvent): void {
        if (event.key === "Escape") {
          closeModal();
        }
      }

      snippets.forEach((snippet) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = `${snippet.label}: ${snippet.text}`;
        button.style.textAlign = "left";
        button.style.width = "100%";
        button.style.padding = "10px";
        button.style.borderRadius = "10px";
        button.style.border = "1px solid #cbd5e1";
        button.style.background = "#f8fafc";
        button.style.color = "#0f172a";
        button.style.cursor = "pointer";
        button.style.fontSize = "13px";
        button.style.lineHeight = "1.35";

        button.addEventListener("click", () => {
          applyValue(target, snippet.text);
          debug("snippet selected", { label: snippet.label });
          closeModal();
        });

        list.append(button);
      });

      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.textContent = "Close";
      cancelButton.style.marginTop = "12px";
      cancelButton.style.padding = "8px 12px";
      cancelButton.style.borderRadius = "8px";
      cancelButton.style.border = "1px solid #cbd5e1";
      cancelButton.style.background = "#ffffff";
      cancelButton.style.color = "#0f172a";
      cancelButton.style.cursor = "pointer";

      cancelButton.addEventListener("click", closeModal);

      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) {
          closeModal();
        }
      });

      modal.append(title, subtitle, list, cancelButton);
      overlay.append(modal);
      document.body.append(overlay);
      document.addEventListener("keydown", handleEsc);
    }

    function showTooltipForField(field: HTMLInputElement | HTMLTextAreaElement): void {
      clearHideTooltipTimer();
      activeField = field;

      const button = ensureTooltipButton();
      positionTooltipForField(field);
      button.style.display = "inline-block";

      button.addEventListener("click", (): void => {
        if (!activeField) {
          debug("tooltip clicked with no active field");

          return;
        }

        showSnippetModal(activeField);
      });

      debug("tooltip shown", {
        id: field.id,
        name: field.name,
      });
    }

    document.addEventListener(
      "focusin",
      (event) => {
        if (!isSupportedField(event.target)) {
          return;
        }

        showTooltipForField(event.target);
      },
      true,
    );

    document.addEventListener(
      "focusout",
      (event) => {
        if (!isSupportedField(event.target)) {
          return;
        }

        hideTooltipTimer = setTimeout(() => {
          hideTooltip();
        }, 160);
      },
      true,
    );

    window.addEventListener("scroll", () => {
      if (activeField && tooltipButton && tooltipButton.style.display !== "none") {
        positionTooltipForField(activeField);
      }
    });

    window.addEventListener("resize", () => {
      if (activeField && tooltipButton && tooltipButton.style.display !== "none") {
        positionTooltipForField(activeField);
      }
    });

    debug("focus listeners attached");
  },
});

