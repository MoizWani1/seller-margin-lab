/** Financial projection model. All inputs use one currency; fee and return rates are decimals. */
export function calculate(i) {
  const {price,cost,packing,shipping,fee,fixedFee,returns,recovery,returnShipping,overhead,orders,target} = i;
  const values = Object.values(i);
  if (values.some(x => !Number.isFinite(x) || x < 0) ||
      price <= 0 || orders < 1 || !Number.isInteger(orders) || [fee, returns, recovery, target].some(x=>x>1))
    throw new RangeError('Enter non-negative values; price must be positive, orders must be a whole number, and rates must be 0–100%.');
  const kept = 1-returns;
  const revenue = price * kept;
  const commission = revenue * fee;
  const consumedCost = cost * (1-returns*recovery);
  const fulfillment = packing + shipping + fixedFee + returns * returnShipping;
  const variable = commission + consumedCost + fulfillment;
  const contribution = revenue-variable;
  const periodNet = contribution * orders - overhead;
  const net = periodNet/orders;
  const base = consumedCost+fulfillment+overhead/orders;
  const priceFloor = kept*(1-fee)>0 ? base/(kept*(1-fee)) : null;
  const priceTarget = kept*(1-fee-target)>0 ? base/(kept*(1-fee-target)) : null;
  const breakEvenOrders = overhead===0 ? (contribution>=0?0:null) : contribution>0 ? Math.ceil(overhead/contribution) : null;
  return {revenue,commission,consumedCost,fulfillment,variable,contribution,periodNet,net,margin:revenue>0 ? net/revenue : null,priceFloor,priceTarget,breakEvenOrders, overheadShare: overhead/orders};
}
