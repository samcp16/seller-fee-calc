/* SellerFeeCalc — centralized rates and pure calculator functions.
 * Works as a browser global (SellerFeeCalc) and as a CommonJS module for Node tests.
 * Every rate carries checked: YYYY-MM-DD + an official source URL.
 * Rates marked verified:false are editable on each page via "rate overrides".
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SellerFeeCalc = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var SITE = {
    name: "SellerFeeCalc",
    tagline: "Seller fee and margin calculators for online sellers.",
    checked: "2026-12-10",
    currency: "USD"
  };

  function rate(value, source, note, verified, checked) {
    return {
      value: value,
      checked: checked || SITE.checked,
      source: source,
      note: note || "",
      verified: verified !== false
    };
  }

  var KDP_ROYALTY = "https://kdp.amazon.com/en_US/help/topic/G201834330";
  var KDP_PRINT = "https://kdp.amazon.com/en_US/help/topic/G201834340";
  var ETSY_FEES = "https://help.etsy.com/hc/en-us/articles/115014483627";
  var EBAY_FEES = "https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees";
  var FBA_FEES = "https://sellercentral.amazon.com/help/hub/reference/200336920";
  var PAYONEER = "https://www.payoneer.com/pricing/";
  var IRS_W8BEN = "https://www.irs.gov/forms-pubs/about-form-w-8ben";
  var IRS_TREATIES = "https://www.irs.gov/businesses/international-businesses/united-states-income-tax-treaties-a-to-z";

  var RATES = {
    kdp: {
      threshold: rate(9.99, KDP_ROYALTY, "Amazon.com: $9.99 and above = 60%; $9.98 and below = 50%.", true),
      royalty60: rate(0.60, KDP_ROYALTY, "60% royalty tier, Amazon.com.", true),
      royalty50: rate(0.50, KDP_ROYALTY, "50% royalty tier, Amazon.com.", true),
      flatPageLimit: rate(110, KDP_PRINT, "Flat printing cost applies up to this page count in this model.", false),
      printLargeFlat: rate(2.84, KDP_PRINT, "Black ink, large trim, flat tier.", true),
      printRegularFlat: rate(2.30, KDP_PRINT, "Black ink, regular trim, flat tier.", true),
      printBase: rate(1.00, KDP_PRINT, "Fixed component above the flat tier.", true),
      printLargePerPage: rate(0.017, KDP_PRINT, "Black ink, large trim, per-page component.", true),
      printRegularPerPage: rate(0.012, KDP_PRINT, "Black ink, regular trim, per-page component.", true),
      defaultTax: rate(0.30, IRS_W8BEN, "No US tax treaty: 30% withholding on royalties.", true)
    },
    kdpTax: {
      options: [
        { code: "none", label: "No treaty (e.g. Macau, Hong Kong) - 30%", value: 0.30, source: IRS_W8BEN },
        { code: "ca", label: "Canada - 0%", value: 0, source: IRS_TREATIES },
        { code: "au", label: "Australia - 5%", value: 0.05, source: IRS_TREATIES },
        { code: "uk", label: "United Kingdom - 0%", value: 0, source: IRS_TREATIES },
        { code: "de", label: "Germany - 0%", value: 0, source: IRS_TREATIES },
        { code: "custom", label: "Custom rate", value: 0.15, source: IRS_TREATIES }
      ]
    },
    etsy: {
      listingFee: rate(0.20, ETSY_FEES, "Per listing, charged whether or not it sells.", true),
      transactionRate: rate(0.065, ETSY_FEES, "6.5% of total order amount including shipping.", true),
      paymentRate: rate(0.03, ETSY_FEES, "US Etsy Payments base rate (3%); varies by bank country.", true),
      paymentFixed: rate(0.25, ETSY_FEES, "US Etsy Payments fixed component ($0.25); varies by bank country.", true),
      offsiteRate: rate(0.15, ETSY_FEES, "Offsite Ads 15% under $10k trailing 12-month sales.", true),
      offsiteDiscountedRate: rate(0.12, ETSY_FEES, "12% at or above $10k trailing sales.", true)
    },
    ebay: {
      fvRateGeneral: rate(0.136, EBAY_FEES, "Standard category final value fee (13.6% up to $7,500, no Store).", true),
      perOrderFee: rate(0.40, EBAY_FEES, "$0.40 per order over $10 ($0.30 for orders $10 or less).", true),
      insertFee: rate(0.35, EBAY_FEES, "Insertion fee after monthly zero-insertion quota.", false),
      internationalRate: rate(0.0165, EBAY_FEES, "Typical international fee; check live seller region table.", false)
    },
    fba: {
      referralRate: rate(0.15, FBA_FEES, "Typical general-category referral fee (15%); category dependent.", false),
      fulfillment: {
        small4oz: rate(3.22, FBA_FEES, "Small standard, up to 4 oz.", false),
        small8oz: rate(3.33, FBA_FEES, "Small standard, 4-8 oz.", false),
        large1lb: rate(4.75, FBA_FEES, "Large standard, up to 1 lb.", false)
      },
      storagePerCubicFoot: rate(0.78, FBA_FEES, "Illustrative monthly storage rate.", false)
    },
    payoneer: {
      withdrawRate: rate(0.00, PAYONEER, "0% on same-currency USD withdrawals under $50k/mo (flat fee applies).", true),
      fixedFee: rate(1.50, PAYONEER, "$1.50 USD-to-USD withdrawal ($4.00 for transfers under $400).", true),
      fxSpread: rate(0.02, PAYONEER, "Up to 2.0% above mid-market rate for cross-currency local bank withdrawal.", true)
    },
    pod: {
      platformRate: rate(0.00, "https://www.printful.com/pricing", "Marketplace/platform take rate; 0 if selling direct.", false),
      singlePrint: rate(12.00, "https://www.printful.com/pricing", "Single-item print cost example.", false),
      bulkPrint: rate(8.50, "https://www.printful.com/pricing", "Bulk print cost example.", false),
      baseCost: rate(0.00, "https://www.printful.com/pricing", "Blank product cost.", false)
    },
    pricing: {
      variableFeeRate: rate(0.03, ETSY_FEES, "Illustrative payment processing percentage.", false),
      fixedFee: rate(0.30, ETSY_FEES, "Illustrative per-order fixed fee.", false)
    },
    ads: {},
    tax: {
      defaultRate: rate(0.08, "https://www.irs.gov/businesses/small-businesses-self-employed/sales-tax", "Illustrative US sales tax rate; confirm your state.", false)
    }
  };

  var TOOLS = [
    { slug: "kdp-royalty", title: "Amazon KDP Royalty Calculator", short: "Paperback royalty after printing cost." },
    { slug: "kdp-tax-withholding", title: "KDP Tax Withholding Calculator", short: "Non-US author net after W-8BEN withholding." },
    { slug: "etsy-fee", title: "Etsy Fee Calculator", short: "Net after listing, transaction and payment fees." },
    { slug: "ebay-fee", title: "eBay Final Value Fee Calculator", short: "Separate percentage fees from per-order fees." },
    { slug: "amazon-fba-fee", title: "Amazon FBA Fee Calculator", short: "Referral, fulfillment, storage and COGS." },
    { slug: "payoneer-fx", title: "Payoneer FX Calculator", short: "Split withdrawal fee from FX spread." },
    { slug: "pod-margin", title: "Print on Demand Margin Calculator", short: "Single vs bulk print cost modes." },
    { slug: "pricing-margin", title: "Product Pricing Calculator", short: "Reverse price from a target margin." },
    { slug: "break-even-ads", title: "Break-even ROAS Calculator", short: "Use margin, not revenue, to break even." },
    { slug: "sales-tax-vat", title: "Sales Tax / VAT Calculator", short: "Tax-inclusive and tax-exclusive pricing." }
  ];

  function num(value) {
    var number = Number(value);
    return Number.isFinite(number) ? number : NaN;
  }

  function money(value) {
    if (!Number.isFinite(value)) return "n/a";
    return "$" + value.toFixed(2);
  }

  function fail(message) {
    return { ok: false, error: message };
  }

  function rateValue(path, overrides) {
    var supplied = overrides || {};
    if (Object.prototype.hasOwnProperty.call(supplied, path)) {
      var custom = num(supplied[path]);
      if (!Number.isFinite(custom)) return NaN;
      return custom;
    }
    var node = RATES;
    var parts = path.split(".");
    for (var i = 0; i < parts.length; i += 1) {
      node = node && node[parts[i]];
    }
    return node && typeof node === "object" ? num(node.value) : num(node);
  }

  function kdpRoyalty(inputs, overrides) {
    var price = num(inputs.price);
    var pages = num(inputs.pages);
    var taxRate = num(inputs.taxRate);
    if (!Number.isFinite(price) || !Number.isFinite(pages) || price <= 0 || pages <= 0) {
      return fail("Enter a list price and page count greater than zero.");
    }
    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
      return fail("Tax rate must be between 0% and 100%.");
    }
    var large = inputs.trim !== "regular";
    var rate = price >= rateValue("kdp.threshold", overrides)
      ? rateValue("kdp.royalty60", overrides)
      : rateValue("kdp.royalty50", overrides);
    var printCost;
    if (pages <= rateValue("kdp.flatPageLimit", overrides)) {
      printCost = large
        ? rateValue("kdp.printLargeFlat", overrides)
        : rateValue("kdp.printRegularFlat", overrides);
    } else {
      printCost = rateValue("kdp.printBase", overrides) +
        pages * (large ? rateValue("kdp.printLargePerPage", overrides)
                       : rateValue("kdp.printRegularPerPage", overrides));
    }
    var royalty = rate * price - printCost;
    var net = royalty * (1 - taxRate);
    var target = num(inputs.targetMonthly);
    var units = Number.isFinite(target) && target > 0 && net > 0
      ? Math.ceil(target / net)
      : null;
    return {
      ok: true,
      rows: [
        { label: "Royalty rate", value: (rate * 100).toFixed(0) + "%" },
        { label: "Printing cost", value: money(printCost) },
        { label: "Royalty before tax", value: money(royalty) },
        { label: "Withholding tax", value: (taxRate * 100).toFixed(0) + "%" },
        { label: "Net per copy", value: money(net), primary: true }
      ].concat(units === null ? [] : [
        { label: "Copies for target monthly income", value: String(units) }
      ]),
      raw: { rate: rate, printCost: printCost, royalty: royalty, net: net }
    };
  }

  function kdpTaxWithholding(inputs, overrides) {
    var royalty = num(inputs.royalty);
    var taxRate = num(inputs.taxRate);
    if (!Number.isFinite(royalty) || !Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
      return fail("Enter a royalty and a tax rate between 0% and 100%.");
    }
    var tax = royalty * taxRate;
    return {
      ok: true,
      rows: [
        { label: "Royalty before withholding", value: money(royalty) },
        { label: "Withheld", value: money(tax) },
        { label: "Net received", value: money(royalty - tax), primary: true }
      ],
      raw: { tax: tax, net: royalty - tax }
    };
  }

  function etsyFee(inputs, overrides) {
    var price = num(inputs.price);
    var shipping = num(inputs.shipping) || 0;
    if (!Number.isFinite(price) || price < 0) return fail("Enter a valid list price.");
    var listing = rateValue("etsy.listingFee", overrides);
    var transaction = price * rateValue("etsy.transactionRate", overrides);
    var payment = price * rateValue("etsy.paymentRate", overrides) + rateValue("etsy.paymentFixed", overrides);
    var offsite = inputs.offsite === true || inputs.offsite === "yes"
      ? price * rateValue(inputs.discounted === true ? "etsy.offsiteDiscountedRate" : "etsy.offsiteRate", overrides)
      : 0;
    var net = price - shipping - listing - transaction - payment - offsite;
    return {
      ok: true,
      rows: [
        { label: "Listing fee", value: money(listing) },
        { label: "Transaction fee", value: money(transaction) },
        { label: "Payment processing", value: money(payment) },
        { label: "Offsite Ads", value: money(offsite) },
        { label: "Net per sale", value: money(net), primary: true }
      ],
      raw: { net: net }
    };
  }

  function ebayFee(inputs, overrides) {
    var price = num(inputs.price);
    var shipping = num(inputs.shipping) || 0;
    if (!Number.isFinite(price) || price < 0) return fail("Enter a valid sale price.");
    var fv = price * rateValue("ebay.fvRateGeneral", overrides);
    var perOrder = rateValue("ebay.perOrderFee", overrides);
    var insertion = rateValue("ebay.insertFee", overrides);
    var international = inputs.international === true || inputs.international === "yes"
      ? price * rateValue("ebay.internationalRate", overrides) : 0;
    var totalFees = fv + perOrder + insertion + international;
    var net = price - shipping - totalFees;
    return {
      ok: true,
      rows: [
        { label: "Final value fee", value: money(fv) },
        { label: "Per-order fee", value: money(perOrder) },
        { label: "Insertion fee", value: money(insertion) },
        { label: "International fee", value: money(international) },
        { label: "Net per sale", value: money(net), primary: true }
      ],
      raw: { net: net }
    };
  }

  function fbaFee(inputs, overrides) {
    var price = num(inputs.price);
    var cogs = num(inputs.cogs) || 0;
    var storage = num(inputs.storage) || 0;
    if (!Number.isFinite(price) || price < 0) return fail("Enter a valid sale price.");
    var referral = price * rateValue("fba.referralRate", overrides);
    var tier = inputs.tier || "small4oz";
    var fulfillment = rateValue("fba.fulfillment." + tier, overrides);
    if (!Number.isFinite(fulfillment)) return fail("Unknown size tier.");
    var net = price - referral - fulfillment - storage - cogs;
    return {
      ok: true,
      rows: [
        { label: "Referral fee", value: money(referral) },
        { label: "Fulfillment fee", value: money(fulfillment) },
        { label: "Storage", value: money(storage) },
        { label: "Cost of goods", value: money(cogs) },
        { label: "Net per unit", value: money(net), primary: true }
      ],
      raw: { net: net }
    };
  }

  function payoneerFx(inputs, overrides) {
    var amount = num(inputs.amount);
    if (!Number.isFinite(amount) || amount <= 0) return fail("Enter an amount greater than zero.");
    var withdrawRate = rateValue("payoneer.withdrawRate", overrides);
    var fixedFee = rateValue("payoneer.fixedFee", overrides);
    var spread = rateValue("payoneer.fxSpread", overrides);
    var received = amount * (1 - withdrawRate) - fixedFee - amount * spread;
    var effective = received / amount;
    return {
      ok: true,
      rows: [
        { label: "Withdrawal percentage fee", value: money(amount * withdrawRate) },
        { label: "Fixed fee", value: money(fixedFee) },
        { label: "FX spread", value: money(amount * spread) },
        { label: "Received", value: money(received), primary: true },
        { label: "Effective rate", value: effective.toFixed(4) }
      ],
      raw: { received: received, effectiveRate: effective }
    };
  }

  function podMargin(inputs, overrides) {
    var price = num(inputs.price);
    var shipping = num(inputs.shipping) || 0;
    if (!Number.isFinite(price) || price < 0) return fail("Enter a valid selling price.");
    var base = rateValue("pod.baseCost", overrides);
    var printKey = inputs.mode === "bulk" ? "pod.bulkPrint" : "pod.singlePrint";
    var printCost = rateValue(printKey, overrides);
    var platform = price * rateValue("pod.platformRate", overrides);
    var net = price - base - printCost - shipping - platform;
    return {
      ok: true,
      rows: [
        { label: "Base product cost", value: money(base) },
        { label: "Print cost (" + (inputs.mode === "bulk" ? "bulk" : "single") + ")", value: money(printCost) },
        { label: "Shipping", value: money(shipping) },
        { label: "Platform fee", value: money(platform) },
        { label: "Net margin", value: money(net), primary: true }
      ],
      raw: { net: net }
    };
  }

  function pricingMargin(inputs, overrides) {
    var cogs = num(inputs.cogs);
    var fixedFee = num(inputs.fixedFee);
    var targetMargin = num(inputs.targetMargin);
    var variableRate = num(inputs.variableRate);
    if (!Number.isFinite(cogs) || !Number.isFinite(fixedFee) ||
        !Number.isFinite(targetMargin) || !Number.isFinite(variableRate)) {
      return fail("All fields must be numbers.");
    }
    var denominator = 1 - targetMargin - variableRate;
    if (denominator <= 0) {
      return fail("Target margin plus variable fee rate must be below 100%. The denominator is " +
                  denominator.toFixed(4) + ".");
    }
    var price = (cogs + fixedFee) / denominator;
    return {
      ok: true,
      rows: [
        { label: "Denominator", value: denominator.toFixed(4) },
        { label: "Required selling price", value: money(price), primary: true },
        { label: "Gross profit per unit", value: money(price - cogs - fixedFee - price * variableRate) }
      ],
      raw: { price: price, denominator: denominator }
    };
  }

  function breakEvenAds(inputs, overrides) {
    var margin = num(inputs.margin);
    var orderValue = num(inputs.orderValue);
    var conversion = num(inputs.conversion);
    if (!Number.isFinite(margin) || !Number.isFinite(orderValue) || !Number.isFinite(conversion)) {
      return fail("Enter margin, order value and conversion rate.");
    }
    if (margin <= 0) return fail("Margin must be greater than zero.");
    if (conversion <= 0 || conversion > 1) return fail("Conversion rate must be between 0 and 1.");
    var roas = 1 / margin;
    var maxCpc = orderValue * margin * conversion;
    return {
      ok: true,
      rows: [
        { label: "Break-even ROAS", value: roas.toFixed(2), primary: true },
        { label: "Max CPC", value: money(maxCpc), primary: true }
      ],
      raw: { roas: roas, maxCpc: maxCpc }
    };
  }

  function salesTaxVat(inputs, overrides) {
    var rate = num(inputs.rate);
    var amount = num(inputs.amount);
    if (!Number.isFinite(rate) || !Number.isFinite(amount) || rate < 0 || amount < 0) {
      return fail("Enter a non-negative rate and amount.");
    }
    if (inputs.mode === "inclusive") {
      var net = amount / (1 + rate);
      return {
        ok: true,
        rows: [
          { label: "Tax-inclusive amount", value: money(amount) },
          { label: "Net revenue", value: money(net), primary: true },
          { label: "Tax portion", value: money(amount - net) }
        ],
        raw: { net: net, gross: amount }
      };
    }
    var gross = amount * (1 + rate);
    return {
      ok: true,
      rows: [
        { label: "Net amount", value: money(amount) },
        { label: "Tax", value: money(gross - amount) },
        { label: "Gross charged", value: money(gross), primary: true }
      ],
      raw: { net: amount, gross: gross }
    };
  }

  var CALCULATORS = {
    "kdp-royalty": kdpRoyalty,
    "kdp-tax-withholding": kdpTaxWithholding,
    "etsy-fee": etsyFee,
    "ebay-fee": ebayFee,
    "amazon-fba-fee": fbaFee,
    "payoneer-fx": payoneerFx,
    "pod-margin": podMargin,
    "pricing-margin": pricingMargin,
    "break-even-ads": breakEvenAds,
    "sales-tax-vat": salesTaxVat
  };

  return {
    SITE: SITE,
    RATES: RATES,
    TOOLS: TOOLS,
    CALCULATORS: CALCULATORS,
    rateValue: rateValue,
    num: num,
    money: money,
    kdpRoyalty: kdpRoyalty,
    kdpTaxWithholding: kdpTaxWithholding,
    etsyFee: etsyFee,
    ebayFee: ebayFee,
    fbaFee: fbaFee,
    payoneerFx: payoneerFx,
    podMargin: podMargin,
    pricingMargin: pricingMargin,
    breakEvenAds: breakEvenAds,
    salesTaxVat: salesTaxVat
  };
});
