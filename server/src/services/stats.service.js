const statsModel = require("../models/stats.model");

// "1234" -> "1.2K+", "999" -> "999", "2500000" -> "2.5M+"
function formatCount(n) {
  if (n >= 1_000_000) return `${trimZero((n / 1_000_000).toFixed(1))}M+`;
  if (n >= 1_000) return `${trimZero((n / 1_000).toFixed(1))}K+`;
  return String(n);
}

function trimZero(s) {
  return s.endsWith(".0") ? s.slice(0, -2) : s;
}

async function getPublicStats() {
  const { customerCount, productCount, orderCount, avgRating } = await statsModel.getRawStats();

  return {
    stats: [
      { n: formatCount(customerCount), l: "Happy Customers" },
      { n: formatCount(productCount), l: "Products Curated" },
      { n: avgRating ? `${avgRating.toFixed(1)}/5` : "New", l: "Average Rating" },
      { n: formatCount(orderCount), l: "Orders Delivered" },
    ],
  };
}

module.exports = { getPublicStats };
