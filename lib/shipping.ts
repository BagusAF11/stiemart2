// ============================================================
// Perhitungan Ongkos Kirim (Shipping Cost)
// ------------------------------------------------------------
// Slot integrasi API kurir dikosongkan. Untuk produksi, hubungkan
// ke API kurir (mis. RajaOngkir, Biteship, dll) di fungsi
// `fetchShippingRatesFromApi` di bawah ini.
// ============================================================

export interface ShippingOption {
  courier: string
  service: string
  cost: number
  etd: string
}

// Daftar kurir yang tersedia (placeholder)
export const couriers = [
  { code: "jne", name: "JNE" },
  { code: "sicepat", name: "SiCepat" },
  { code: "jnt", name: "J&T Express" },
  { code: "anteraja", name: "AnterAja" },
] as const

// Tarif dasar simulasi per kurir (Rp per kg, hanya untuk demo lokal)
const baseRatePerKg: Record<string, number> = {
  jne: 12000,
  sicepat: 11000,
  jnt: 11500,
  anteraja: 10500,
}

/**
 * SLOT API KURIR — KOSONG
 *
 * Ganti isi fungsi ini dengan panggilan ke API kurir yang sebenarnya.
 * Contoh:
 *   const res = await fetch("https://api.kurir.example/rates", {
 *     method: "POST",
 *     headers: { Authorization: `Bearer ${process.env.SHIPPING_API_KEY}` },
 *     body: JSON.stringify({ origin, destination, weight }),
 *   })
 *   return await res.json()
 */
export async function fetchShippingRatesFromApi(_params: {
  originCity: string
  destinationCity: string
  weightGram: number
}): Promise<ShippingOption[] | null> {
  // TODO: integrasikan API kurir di sini.
  return null
}

/**
 * Estimasi ongkir lokal (fallback) saat API belum terhubung.
 * Tetap memberikan hasil agar alur checkout dapat diuji.
 */
export function estimateShipping(params: {
  originCity: string
  destinationCity: string
  weightGram: number
}): ShippingOption[] {
  const { originCity, destinationCity, weightGram } = params
  const weightKg = Math.max(1, Math.ceil(weightGram / 1000))
  const sameCity =
    originCity.trim().toLowerCase() === destinationCity.trim().toLowerCase()
  const distanceFactor = sameCity ? 0.6 : 1

  return couriers.map((c) => {
    const base = baseRatePerKg[c.code] ?? 12000
    const cost = Math.round(base * weightKg * distanceFactor)
    return {
      courier: c.name,
      service: sameCity ? "Same Day / Reguler" : "Reguler",
      cost,
      etd: sameCity ? "1 hari" : "2-4 hari",
    }
  })
}

/**
 * Mengambil opsi ongkir: coba API dulu, fallback ke estimasi lokal.
 */
export async function getShippingOptions(params: {
  originCity: string
  destinationCity: string
  weightGram: number
}): Promise<ShippingOption[]> {
  const fromApi = await fetchShippingRatesFromApi(params)
  if (fromApi && fromApi.length > 0) return fromApi
  return estimateShipping(params)
}
