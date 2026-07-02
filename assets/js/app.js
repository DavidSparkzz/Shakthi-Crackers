/* ==========================================================================
   SASHTI CRACKERS — app.js
   Shared / global behaviours used on every page:
     - Sticky header (shrink + hide topbar on scroll)
     - Mobile menu toggle
     - Scroll-to-top button (fade in/out + smooth scroll)
     - Smooth scrolling for in-page anchor links
     - Footer current-year injection
     - Contact form dummy submit handling
     - Generic currency formatting helper (used by cart.js / other modules)
   ========================================================================== */
(function ($) {
  "use strict";

  /**
   * Format a number as Indian Rupee currency, e.g. 8657 -> "₹8,657.00"
   * Exposed on window so cart.js / track-order.js can reuse it.
   */
  window.SashtiUtils = window.SashtiUtils || {};
  window.SashtiUtils.formatCurrency = function (amount) {
    var num = Number(amount) || 0;
    var isNegative = num < 0;
    num = Math.abs(num);
    var parts = num.toFixed(2).split(".");
    var integerPart = parts[0];
    var decimalPart = parts[1];

    // Indian numbering (last 3 digits, then groups of 2)
    var lastThree = integerPart.substring(integerPart.length - 3);
    var otherNumbers = integerPart.substring(0, integerPart.length - 3);
    if (otherNumbers !== "") {
      lastThree = "," + lastThree;
    }
    var formatted = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;

    return (isNegative ? "-" : "") + "₹" + formatted + "." + decimalPart;
  };

  $(function () {

    /* ----------------------------------------------------------------
       1. STICKY HEADER
       ---------------------------------------------------------------- */
    var $header = $("#siteHeader");
    var scrollThreshold = 40;

    function handleHeaderScroll() {
      if ($(window).scrollTop() > scrollThreshold) {
        $header.addClass("is-scrolled");
      } else {
        $header.removeClass("is-scrolled");
      }
    }
    handleHeaderScroll();
    $(window).on("scroll", handleHeaderScroll);

    /* ----------------------------------------------------------------
       2. MOBILE MENU TOGGLE
       ---------------------------------------------------------------- */
    var $menuToggle = $("#mobileMenuToggle");
    var $mainMenu = $("#mainMenu");

    $menuToggle.on("click", function () {
      var isOpen = $mainMenu.toggleClass("is-open").hasClass("is-open");
      $(this).attr("aria-expanded", isOpen);
      $(this)
        .find("i")
        .toggleClass("bi-list", !isOpen)
        .toggleClass("bi-x-lg", isOpen);
    });

    // Close mobile menu after clicking a nav link
    $mainMenu.on("click", "a", function () {
      $mainMenu.removeClass("is-open");
      $menuToggle.attr("aria-expanded", false).find("i").removeClass("bi-x-lg").addClass("bi-list");
    });

    /* ----------------------------------------------------------------
       3. SCROLL TO TOP BUTTON
       ---------------------------------------------------------------- */
    var $scrollTopBtn = $("#scrollTopBtn");

    function handleScrollTopVisibility() {
      if ($(window).scrollTop() > 300) {
        $scrollTopBtn.addClass("is-visible");
      } else {
        $scrollTopBtn.removeClass("is-visible");
      }
    }
    handleScrollTopVisibility();
    $(window).on("scroll", handleScrollTopVisibility);

    $scrollTopBtn.on("click", function () {
      $("html, body").animate({ scrollTop: 0 }, 500);
    });

    /* ----------------------------------------------------------------
       4. SMOOTH SCROLL FOR IN-PAGE ANCHORS
       ---------------------------------------------------------------- */
    $('a[href^="#"]:not([data-bs-toggle])').on("click", function (e) {
      var targetId = $(this).attr("href");
      if (targetId === "#" || targetId.length < 2) return;
      var $target = $(targetId);
      if ($target.length) {
        e.preventDefault();
        var headerOffset = $("#siteHeader").outerHeight() || 0;
        $("html, body").animate(
          { scrollTop: $target.offset().top - headerOffset - 10 },
          450
        );
      }
    });

    /* ----------------------------------------------------------------
       5. FOOTER CURRENT YEAR
       ---------------------------------------------------------------- */
    $("#currentYear").text(new Date().getFullYear());

    /* ----------------------------------------------------------------
       6. AOS INIT (if library present)
       ---------------------------------------------------------------- */
    if (window.AOS) {
      AOS.init({ duration: 600, once: true, offset: 60 });
    }

    /* ----------------------------------------------------------------
       7. CONTACT FORM (dummy submit — contact.html)
       ---------------------------------------------------------------- */
    var $contactForm = $("#contactForm");
    if ($contactForm.length) {
      $contactForm.on("submit", function (e) {
        e.preventDefault();
        if (!this.checkValidity()) {
          $(this).addClass("was-validated");
          return;
        }
        $("#contactSuccessAlert").removeClass("d-none");
        this.reset();
        $(this).removeClass("was-validated");
        window.setTimeout(function () {
          $("#contactSuccessAlert").addClass("d-none");
        }, 6000);
      });
    }

  });

})(jQuery);
