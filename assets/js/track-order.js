/* ==========================================================================
   SASHTI CRACKERS — track-order.js
   Handles track-order.html:
     - Validate Order ID + Mobile Number
     - Show dummy order timeline result (or an error alert for bad input)
   ========================================================================== */
(function ($) {
  "use strict";

  $(function () {
    var $form = $("#trackOrderForm");
    if (!$form.length) return; // not on track-order.html

    $form.on("submit", function (e) {
      e.preventDefault();

      var orderId = $("#orderIdInput").val().trim().toUpperCase();
      var mobile = $("#trackMobileInput").val().trim();

      var $resultCard = $("#trackResultCard");
      var $errorAlert = $("#trackErrorAlert");

      var isValidOrderId = /^SCK[0-9]{5,}$/.test(orderId);
      var isValidMobile = /^[0-9]{10}$/.test(mobile);

      if (!isValidOrderId || !isValidMobile) {
        $resultCard.addClass("d-none");
        $errorAlert.removeClass("d-none");
        return;
      }

      $errorAlert.addClass("d-none");
      $("#resultOrderId").text(orderId);
      $resultCard.removeClass("d-none");

      $("html, body").animate({ scrollTop: $resultCard.offset().top - 100 }, 400);
    });
  });

})(jQuery);
