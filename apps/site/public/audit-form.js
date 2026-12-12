// SangamaDB AI — audit lead form (progressive enhancement)
// The form works as a normal POST to /api/leads; this script enhances it
// with inline validation and results without a page reload.

(function () {
  const form = document.getElementById("lead-form")
  const result = document.getElementById("form-result")
  const submitBtn = document.getElementById("submit-btn")
  const turnstileField = document.querySelector(".turnstile-field")
  const tokenInput = document.getElementById("turnstile-token")

  if (!form || !result || !submitBtn) return

  let turnstileToken = ""

  // Turnstile callback (global, set by the widget script)
  window.onTurnstileVerify = (token) => {
    turnstileToken = token
    if (tokenInput) tokenInput.value = token
  }

  function show(message, kind) {
    result.textContent = message
    result.className = "form-result " + kind
    result.hidden = false
  }

  function clear() {
    result.hidden = true
    result.textContent = ""
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    clear()
    submitBtn.disabled = true
    submitBtn.textContent = "Sending…"

    const formData = new FormData(form)
    if (turnstileToken) formData.set("turnstileToken", turnstileToken)

    const body = {}
    for (const [key, value] of formData.entries()) {
      body[key] = value
    }

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const json = await res.json().catch(() => ({}))

      if (res.ok) {
        show(
          "Thank you — your sandbox audit request has been received. We’ll be in touch shortly.",
          "success"
        )
        form.reset()
        turnstileToken = ""
        if (tokenInput) tokenInput.value = ""
      } else {
        show(json.error || "Request failed. Please try again.", "error")
      }
    } catch {
      show("Request failed. Please try again.", "error")
    } finally {
      submitBtn.disabled = false
      submitBtn.textContent = "Request audit"
    }
  })
})();
