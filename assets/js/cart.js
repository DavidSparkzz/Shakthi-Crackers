/* ==========================================================================
   SASHTI CRACKERS — cart.js
   Handles both the Quick Shopping page and the Checkout page:
     - Quantity increase / decrease
     - Row + grand subtotal calculation
     - Sticky summary cards (products / items / total / savings)
     - Cart badge + header total pill live update
     - Coupon apply (dummy)
     - Checkout stepper navigation (Review -> Delivery -> Payment -> Confirmed)
     - Delete cart item (checkout page)
     - PDF / Excel pricelist download (dummy, toast feedback)
   ========================================================================== */
(function ($) {
  "use strict";

  var fmt = function (n) {
    return window.SashtiUtils ? window.SashtiUtils.formatCurrency(n) : "₹" + Number(n).toFixed(2);
  };

  $(function () {

    /* ------------------------------------------------------------------
       SHARED: qty +/- buttons (works for both Quick Shopping & Checkout
       because both use the same .qty-selector / .qty-input markup)
       ------------------------------------------------------------------ */
    $(document).on("click", ".qty-plus", function () {
      var $input = $(this).siblings(".qty-input");
      var newVal = (parseInt($input.val(), 10) || 0) + 1;
      $input.val(newVal).trigger("change");
    });

    $(document).on("click", ".qty-minus", function () {
      var $input = $(this).siblings(".qty-input");
      var min = parseInt($input.attr("min"), 10) || 0;
      var newVal = (parseInt($input.val(), 10) || 0) - 1;
      if (newVal < min) newVal = min;
      $input.val(newVal).trigger("change");
    });

    $(document).on("change input", ".qty-input", function () {
      var min = parseInt($(this).attr("min"), 10) || 0;
      var val = parseInt($(this).val(), 10);
      if (isNaN(val) || val < min) val = min;
      $(this).val(val);
    });

    /* ==================================================================
       QUICK SHOPPING PAGE
       ================================================================== */
    var $qsTable = $("#quickShopTable");
    if ($qsTable.length) {

      function recalcQuickShopping() {
        var totalAmount = 0;
        var totalSavings = 0;
        var totalItems = 0;
        var productsWithQty = 0;

        $qsTable.find(".qs-product-row").each(function () {
          var $row = $(this);
          var price = parseFloat($row.data("price")) || 0;
          var qty = parseInt($row.find(".qty-input").val(), 10) || 0;
          var subtotal = price * qty;

          $row.find(".row-subtotal").text(fmt(subtotal));

          if (qty > 0) {
            totalAmount += subtotal;
            totalItems += qty;
            productsWithQty += 1;
          }
        });

        // "You Save" — compare offer price total against MRP price ratio (roughly 5x, matching screenshot ratios)
        $qsTable.find(".qs-product-row").each(function () {
          var $row = $(this);
          var qty = parseInt($row.find(".qty-input").val(), 10) || 0;
          if (qty > 0) {
            var price = parseFloat($row.data("price")) || 0;
            var mrpText = $row.find(".price-strike").first().text().replace(/[^0-9.]/g, "");
            var mrp = parseFloat(mrpText) || price * 5;
            totalSavings += (mrp - price) * qty;
          }
        });

        $("#summaryItems").text(String(totalItems).padStart(2, "0"));
        $("#summaryTotal").text(fmt(totalAmount));
        $("#summarySave").text(fmt(totalSavings));

        $("#grandTotalItems").text(totalItems);
        $("#grandTotalValue").text(fmt(totalAmount));
        $("#mobileGrandTotal").text(fmt(totalAmount));

        updateCartBadge(totalItems, totalAmount);
      }

      $qsTable.on("change", ".qty-input", recalcQuickShopping);
      recalcQuickShopping();

      // Download buttons (dummy)
      $("#downloadPdfBtn").on("click", function () {
        showDownloadToast("Pricelist PDF download started…");
      });
      $("#downloadExcelBtn").on("click", function () {
        showDownloadToast("Pricelist Excel download started…");
      });
    }

    function showDownloadToast(message) {
      var $toastEl = $("#downloadToast");
      if (!$toastEl.length) return;
      $("#downloadToastBody").text(message);
      var toast = bootstrap.Toast.getOrCreateInstance($toastEl.get(0));
      toast.show();
    }

    /* ==================================================================
       HEADER CART BADGE + TOTAL PILL (shared helper)
       ================================================================== */
    function updateCartBadge(count, amount) {
      var $badge = $("#cartBadge");
      if ($badge.length) {
        $badge.text(count).addClass("badge-pulse");
        window.setTimeout(function () {
          $badge.removeClass("badge-pulse");
        }, 350);
      }
      if (typeof amount !== "undefined") {
        $("#cartTotalPill").text(fmt(amount));
      }
    }
    window.SashtiUtils = window.SashtiUtils || {};
    window.SashtiUtils.updateCartBadge = updateCartBadge;

    /* ==================================================================
       CHECKOUT PAGE — CART TABLE
       ================================================================== */
    var $checkoutTable = $("#checkoutCartTable");
    if ($checkoutTable.length) {

      var DELIVERY_CHARGE = 400;

      function recalcCheckoutCart() {
        var $rows = $checkoutTable.find(".cart-row");
        var subtotal = 0;
        var savings = 0;
        var itemCount = $rows.length;

        $rows.each(function () {
          var $row = $(this);
          var price = parseFloat($row.data("price")) || 0;
          var mrp = parseFloat($row.data("mrp")) || price;
          var qty = parseInt($row.find(".qty-input").val(), 10) || 0;
          var rowSubtotal = price * qty;

          $row.find(".row-subtotal").text(fmt(rowSubtotal));
          subtotal += rowSubtotal;
          savings += (mrp - price) * qty;
        });

        var delivery = itemCount > 0 ? DELIVERY_CHARGE : 0;
        var grandTotal = subtotal + delivery;

        $("#cartItemCount").text(itemCount);
        $("#summarySubtotal").text(fmt(subtotal));
        $("#summarySavings").text("-" + fmt(savings));
        $("#summaryDelivery").text(fmt(delivery));
        $("#summaryGrandTotal").text(fmt(grandTotal));
        $("#paymentGrandTotal").text(fmt(grandTotal));

        updateCartBadge(itemCount, grandTotal);

        if (itemCount === 0) {
          $("#emptyCartState").removeClass("d-none");
          $checkoutTable.closest(".table-responsive").addClass("d-none");
        } else {
          $("#emptyCartState").addClass("d-none");
          $checkoutTable.closest(".table-responsive").removeClass("d-none");
        }
      }

      $checkoutTable.on("change", ".qty-input", recalcCheckoutCart);

      // Delete cart item
      $checkoutTable.on("click", ".btn-remove-item", function () {
        var $row = $(this).closest(".cart-row");
        $row.fadeOut(200, function () {
          $(this).remove();
          recalcCheckoutCart();
        });
      });

      recalcCheckoutCart();

      /* ---------------- Coupon Apply (dummy) ---------------- */
      $("#applyCouponBtn").on("click", function () {
        var code = $("#couponInput").val().trim().toUpperCase();
        var $msg = $("#couponMsg");
        if (!code) {
          $msg.removeClass("text-green").addClass("text-red").text("Please enter a coupon code.");
          return;
        }
        if (code === "DIWALI10") {
          $msg.removeClass("text-red").addClass("text-green").text("Coupon applied! Extra 10% off will reflect at payment.");
        } else {
          $msg.removeClass("text-green").addClass("text-red").text("Invalid or expired coupon code.");
        }
      });

      /* ---------------- Stepper navigation ---------------- */
      function goToStep(stepNumber) {
        $(".checkout-step-panel").addClass("d-none");
        $("#stepPanel" + stepNumber).removeClass("d-none");

        $("#checkoutStepper .step-item").each(function () {
          var step = parseInt($(this).data("step"), 10);
          $(this).removeClass("active completed");
          if (step < stepNumber) {
            $(this).addClass("completed");
          } else if (step === stepNumber) {
            $(this).addClass("active");
          }
        });
        $("#checkoutStepper .step-connector").each(function () {
          var connectorStep = parseInt($(this).data("connector"), 10);
          $(this).toggleClass("completed", connectorStep < stepNumber);
        });

        $("html, body").animate({ scrollTop: $("#checkoutStepper").offset().top - 100 }, 350);
      }
      window.SashtiUtils.goToCheckoutStep = goToStep;

      $("#proceedToDeliveryBtn").on("click", function () {
        if ($checkoutTable.find(".cart-row").length === 0) {
          alert("Your cart is empty. Please add products before proceeding.");
          return;
        }
        goToStep(2);
      });

      $("[data-goto-step]").on("click", function () {
        goToStep(parseInt($(this).data("goto-step"), 10));
      });

      $("#deliveryForm").on("submit", function (e) {
        e.preventDefault();
        if (!this.checkValidity()) {
          $(this).addClass("was-validated");
          return;
        }
        goToStep(3);
      });

      $("#placeOrderBtn").on("click", function () {
        var orderId = "SCK" + Date.now().toString().slice(-8);
        $("#orderIdDisplay").text(orderId);
        goToStep(4);
      });
    }

  });

})(jQuery);
