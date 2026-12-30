// The API works out the price itself, so nobody can change it in the browser.

function roundMoney(amount) {
    return Math.round(amount * 100) / 100;
}

// An option can have its own price in brackets, for example "White ($405)"
function fullPriceOf(product, variant) {
    const start = variant.indexOf("($");
    const end = variant.indexOf(")", start);
    if (start === -1 || end === -1) {
        return product.price;
    }
    const optionPrice = Number(variant.substring(start + 2, end).replace(",", ""));
    if (optionPrice > 0) {
        return optionPrice;
    }
    return product.price;
}

// The full price minus the discount
function priceOf(product, variant) {
    return roundMoney((fullPriceOf(product, variant) * (100 - product.discount)) / 100);
}

module.exports = { priceOf, roundMoney };
