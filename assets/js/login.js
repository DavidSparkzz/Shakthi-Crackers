/* ==========================================================================
   SASHTI CRACKERS — login.js
   Handles login.html only:
     - Show/hide password
     - Mobile + password dummy login submit
     - OTP flow: send OTP -> 6-box OTP input (auto-move / backspace / paste)
       -> resend timer -> verify -> success message -> redirect
   ========================================================================== */
(function ($) {
  "use strict";

  $(function () {

    var $loginPage = $("#mobileLoginForm, #otpVerificationPane");
    if (!$loginPage.length) return; // not on login.html

    /* ------------------------------------------------------------------
       SHOW / HIDE PASSWORD
       ------------------------------------------------------------------ */
    $("#togglePasswordBtn").on("click", function () {
      var $input = $("#passwordInput");
      var isPassword = $input.attr("type") === "password";
      $input.attr("type", isPassword ? "text" : "password");
      $(this).find("i").toggleClass("bi-eye bi-eye-slash");
      $(this).attr("aria-label", isPassword ? "Hide password" : "Show password");
    });

    /* ------------------------------------------------------------------
       MOBILE LOGIN FORM (dummy submit)
       ------------------------------------------------------------------ */
    $("#mobileLoginForm").on("submit", function (e) {
      e.preventDefault();
      if (!this.checkValidity()) {
        $(this).addClass("was-validated");
        return;
      }
      var $btn = $(this).find('button[type="submit"]');
      var originalText = $btn.text();
      $btn.prop("disabled", true).text("Logging in...");
      window.setTimeout(function () {
        $btn.prop("disabled", false).text(originalText);
        window.location.href = "index.html";
      }, 900);
    });

    /* ------------------------------------------------------------------
       OTP FLOW
       ------------------------------------------------------------------ */
    var resendTimerInterval = null;

    function startResendTimer() {
      var seconds = 30;
      $("#resendTimer").text(seconds);
      $("#resendOtpBtn").prop("disabled", true);

      clearInterval(resendTimerInterval);
      resendTimerInterval = setInterval(function () {
        seconds -= 1;
        $("#resendTimer").text(seconds);
        if (seconds <= 0) {
          clearInterval(resendTimerInterval);
          $("#resendOtpBtn").prop("disabled", false);
        }
      }, 1000);
    }

    $("#sendOtpBtn").on("click", function () {
      var $mobileInput = $("#otpMobileInput");
      var $terms = $("#agreeTerms2");

      if (!$mobileInput.val() || $mobileInput.val().length !== 10) {
        $mobileInput.addClass("is-invalid").focus();
        return;
      }
      $mobileInput.removeClass("is-invalid");

      if (!$terms.is(":checked")) {
        alert("Please agree to the Terms & Conditions to continue.");
        return;
      }

      $("#otpSentNumber").text("+91 " + $mobileInput.val());
      $("#otpStepMobile").addClass("d-none");
      $("#otpStepVerify").removeClass("d-none");
      $(".otp-box").val("").first().trigger("focus");
      startResendTimer();
    });

    $("#changeNumberBtn").on("click", function () {
      $("#otpStepVerify").addClass("d-none");
      $("#otpStepMobile").removeClass("d-none");
      clearInterval(resendTimerInterval);
    });

    $("#resendOtpBtn").on("click", function () {
      if ($(this).prop("disabled")) return;
      $(".otp-box").val("");
      $(".otp-box").first().trigger("focus");
      startResendTimer();
    });

    /* ---------------- OTP box auto-move / backspace / paste ---------------- */
    $(document).on("input", ".otp-box", function () {
      var $this = $(this);
      // keep only digits
      $this.val($this.val().replace(/[^0-9]/g, "").slice(0, 1));
      if ($this.val() !== "") {
        $this.next(".otp-box").trigger("focus");
      }
    });

    $(document).on("keydown", ".otp-box", function (e) {
      var $this = $(this);
      if (e.key === "Backspace" && $this.val() === "") {
        $this.prev(".otp-box").trigger("focus");
      }
    });

    $(document).on("paste", ".otp-box", function (e) {
      var pasted = (e.originalEvent.clipboardData || window.clipboardData).getData("text");
      var digits = pasted.replace(/[^0-9]/g, "").split("");
      if (!digits.length) return;
      e.preventDefault();
      var $boxes = $(".otp-box");
      digits.slice(0, $boxes.length).forEach(function (digit, i) {
        $boxes.eq(i).val(digit);
      });
      $boxes.eq(Math.min(digits.length, $boxes.length) - 1).trigger("focus");
    });

    /* ---------------- Verify OTP (dummy) ---------------- */
    $("#verifyOtpBtn").on("click", function () {
      var otp = $(".otp-box")
        .map(function () {
          return $(this).val();
        })
        .get()
        .join("");

      if (otp.length < 6) {
        alert("Please enter the complete 6-digit OTP.");
        return;
      }

      $("#otpStepVerify").addClass("d-none");
      $("#otpSuccessMsg").removeClass("d-none");
      clearInterval(resendTimerInterval);

      window.setTimeout(function () {
        window.location.href = "index.html";
      }, 1500);
    });

  });

})(jQuery);
