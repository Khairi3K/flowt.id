export interface Institution {
  id: string;
  name: string;
  country: string;
  currency: string;
  monogram: string;
}
const entries = [
  ["bca", "BCA", "ID", "IDR"],
  ["mandiri", "Bank Mandiri", "ID", "IDR"],
  ["bni", "BNI", "ID", "IDR"],
  ["bri", "BRI", "ID", "IDR"],
  ["bsi", "Bank Syariah Indonesia", "ID", "IDR"],
  ["btn", "BTN", "ID", "IDR"],
  ["cimb-niaga", "CIMB Niaga", "ID", "IDR"],
  ["danamon", "Danamon", "ID", "IDR"],
  ["permata", "PermataBank", "ID", "IDR"],
  ["maybank-id", "Maybank Indonesia", "ID", "IDR"],
  ["ocbc-id", "OCBC Indonesia", "ID", "IDR"],
  ["panin", "Panin Bank", "ID", "IDR"],
  ["mega", "Bank Mega", "ID", "IDR"],
  ["jago", "Bank Jago", "ID", "IDR"],
  ["blu", "blu by BCA Digital", "ID", "IDR"],
  ["neo", "Bank Neo Commerce", "ID", "IDR"],
  ["seabank", "SeaBank", "ID", "IDR"],
  ["allo", "Allo Bank", "ID", "IDR"],
  ["gopay", "GoPay", "ID", "IDR"],
  ["ovo", "OVO", "ID", "IDR"],
  ["dana", "DANA", "ID", "IDR"],
  ["shopeepay", "ShopeePay", "ID", "IDR"],
  ["linkaja", "LinkAja", "ID", "IDR"],
  ["isaku", "i.saku", "ID", "IDR"],
  ["jenius", "Jenius", "ID", "IDR"],
  ["flip", "Flip", "ID", "IDR"],
  ["wise", "Wise", "GB", "USD"],
  ["paypal", "PayPal", "US", "USD"],
  ["chase", "Chase", "US", "USD"],
  ["bank-of-america", "Bank of America", "US", "USD"],
  ["wells-fargo", "Wells Fargo", "US", "USD"],
  ["citibank-us", "Citibank", "US", "USD"],
  ["capital-one", "Capital One", "US", "USD"],
  ["hsbc-sg", "HSBC Singapore", "SG", "SGD"],
  ["dbs", "DBS", "SG", "SGD"],
  ["ocbc-sg", "OCBC Singapore", "SG", "SGD"],
  ["uob", "UOB", "SG", "SGD"],
  ["maybank-sg", "Maybank Singapore", "SG", "SGD"],
  ["cimb-my", "CIMB Malaysia", "MY", "MYR"],
  ["maybank-my", "Maybank Malaysia", "MY", "MYR"],
  ["public-bank", "Public Bank", "MY", "MYR"],
  ["rhb", "RHB Bank", "MY", "MYR"],
  ["hsbc-my", "HSBC Malaysia", "MY", "MYR"],
  ["standard-chartered", "Standard Chartered", "GB", "USD"],
  ["cash", "Tunai", "ID", "IDR"],
  ["other", "Lainnya", "ID", "IDR"],
] as const;
export const institutions: Institution[] = entries.map(
  ([id, name, country, currency]) => ({
    id,
    name,
    country,
    currency,
    monogram: name.slice(0, 2).toUpperCase(),
  }),
);
