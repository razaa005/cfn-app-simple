module.exports = function getCanSyndicate(summary) {
  return !!summary?.flags?.isSuitableForSyndication && summary?.type === "article";
};
